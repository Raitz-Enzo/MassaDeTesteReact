/* Regras de negócio do Massa de Teste (Incremento 1 do Projeto 2).
   Funções puras, sem DOM e sem React: vieram do script.js praticamente sem mudança,
   só ganharam "export" para serem importadas pelos componentes. */

// Região fiscal do CPF: o nono dígito indica onde ele foi emitido.
export const REGIOES_CPF = [
    { digito: 0, ufs: "RS" },
    { digito: 1, ufs: "DF, GO, MS, MT e TO" },
    { digito: 2, ufs: "AC, AM, AP, PA, RO e RR" },
    { digito: 3, ufs: "CE, MA e PI" },
    { digito: 4, ufs: "AL, PB, PE e RN" },
    { digito: 5, ufs: "BA e SE" },
    { digito: 6, ufs: "MG" },
    { digito: 7, ufs: "ES e RJ" },
    { digito: 8, ufs: "SP" },
    { digito: 9, ufs: "PR e SC" }
];

export const NOMES_TIPO = {
    cpf: "CPF",
    cnpj: "CNPJ",
    "cnpj-alfa": "CNPJ alfanumérico",
    ean13: "EAN-13"
};

export const ALFANUMERICOS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function numeroAleatorio(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function digitosAleatorios(quantidade) {
    const digitos = [];
    for (let i = 0; i < quantidade; i++) {
        digitos.push(numeroAleatorio(0, 9));
    }
    return digitos;
}

// Resto da divisão por 11, regra usada por CPF e CNPJ.
function digitoModulo11(soma) {
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
}

function todosIguais(lista) {
    return lista.every(function (item) {
        return item === lista[0];
    });
}

/* ---------- CPF ---------- */

function calcularDigitosCpf(base) {
    // base: array com 9 números
    let soma = 0;
    for (let i = 0; i < 9; i++) {
        soma += base[i] * (10 - i);
    }
    const d1 = digitoModulo11(soma);

    soma = 0;
    const comD1 = base.concat(d1);
    for (let i = 0; i < 10; i++) {
        soma += comD1[i] * (11 - i);
    }
    const d2 = digitoModulo11(soma);

    return [d1, d2];
}

export function gerarCpf(regiao) {
    let base;
    do {
        base = digitosAleatorios(9);
        if (regiao !== "" && regiao !== undefined) {
            base[8] = Number(regiao);
        }
    } while (todosIguais(base));
    return base.concat(calcularDigitosCpf(base)).join("");
}

export function validarCpf(valor) {
    const limpo = String(valor).replace(/\D/g, "");
    if (limpo.length !== 11) {
        return { valido: false, motivo: "CPF precisa ter 11 dígitos" };
    }
    const numeros = limpo.split("").map(Number);
    if (todosIguais(numeros)) {
        return { valido: false, motivo: "todos os dígitos são iguais" };
    }
    const esperados = calcularDigitosCpf(numeros.slice(0, 9));
    if (numeros[9] !== esperados[0] || numeros[10] !== esperados[1]) {
        return { valido: false, motivo: "dígitos verificadores deveriam ser " + esperados.join("") };
    }
    const regiao = REGIOES_CPF[numeros[8]];
    return { valido: true, motivo: "emitido em " + regiao.ufs };
}

export function formatarCpf(cpf) {
    return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

/* ---------- CNPJ (numérico e alfanumérico) ---------- */

// No CNPJ alfanumérico cada caractere vale o código ASCII menos 48:
// "0" a "9" continuam valendo 0 a 9, "A" vale 17, "B" vale 18 e assim por diante.
function valorCaractereCnpj(caractere) {
    return caractere.charCodeAt(0) - 48;
}

function calcularDigitosCnpj(base) {
    // base: string com 12 caracteres
    const pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

    let soma = 0;
    for (let i = 0; i < 12; i++) {
        soma += valorCaractereCnpj(base[i]) * pesos1[i];
    }
    const d1 = digitoModulo11(soma);

    soma = 0;
    const comD1 = base + d1;
    for (let i = 0; i < 13; i++) {
        soma += valorCaractereCnpj(comD1[i]) * pesos2[i];
    }
    const d2 = digitoModulo11(soma);

    return "" + d1 + d2;
}

export function gerarCnpj(alfanumerico) {
    let raiz = "";
    do {
        raiz = "";
        for (let i = 0; i < 8; i++) {
            if (alfanumerico) {
                raiz += ALFANUMERICOS[numeroAleatorio(0, ALFANUMERICOS.length - 1)];
            } else {
                raiz += numeroAleatorio(0, 9);
            }
        }
        // Garante pelo menos uma letra no alfanumérico, senão ele seria igual a um CNPJ comum
    } while (todosIguais(raiz.split("")) || (alfanumerico && !/[A-Z]/.test(raiz)));

    const base = raiz + "0001"; // 0001 = matriz
    return base + calcularDigitosCnpj(base);
}

export function validarCnpj(valor) {
    const limpo = String(valor).toUpperCase().replace(/[^0-9A-Z]/g, "");
    if (limpo.length !== 14) {
        return { valido: false, motivo: "CNPJ precisa ter 14 caracteres" };
    }
    if (!/^[0-9A-Z]{12}\d{2}$/.test(limpo)) {
        return { valido: false, motivo: "os 2 últimos caracteres precisam ser números" };
    }
    if (todosIguais(limpo.split(""))) {
        return { valido: false, motivo: "todos os caracteres são iguais" };
    }
    const esperados = calcularDigitosCnpj(limpo.slice(0, 12));
    if (limpo.slice(12) !== esperados) {
        return { valido: false, motivo: "dígitos verificadores deveriam ser " + esperados };
    }
    const alfa = /[A-Z]/.test(limpo);
    const filial = limpo.slice(8, 12) === "0001" ? "matriz" : "filial " + limpo.slice(8, 12);
    return { valido: true, motivo: (alfa ? "formato alfanumérico, " : "") + filial };
}

export function formatarCnpj(cnpj) {
    return cnpj.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, "$1.$2.$3/$4-$5");
}

/* ---------- EAN-13 ---------- */

function calcularDigitoEan(base) {
    // base: array com 12 números; pesos alternados 1 e 3
    let soma = 0;
    for (let i = 0; i < 12; i++) {
        soma += base[i] * (i % 2 === 0 ? 1 : 3);
    }
    return (10 - (soma % 10)) % 10;
}

export function gerarEan13() {
    const base = [7, 8, 9].concat(digitosAleatorios(9)); // 789 = prefixo do Brasil
    return base.join("") + calcularDigitoEan(base);
}

export function validarEan13(valor) {
    const limpo = String(valor).replace(/\D/g, "");
    if (limpo.length !== 13) {
        return { valido: false, motivo: "EAN-13 precisa ter 13 dígitos" };
    }
    const numeros = limpo.split("").map(Number);
    const esperado = calcularDigitoEan(numeros.slice(0, 12));
    if (numeros[12] !== esperado) {
        return { valido: false, motivo: "dígito verificador deveria ser " + esperado };
    }
    const pais = limpo.startsWith("789") || limpo.startsWith("790") ? "prefixo do Brasil" : "prefixo " + limpo.slice(0, 3);
    return { valido: true, motivo: pais };
}

/* ---------- Funções gerais ---------- */

export function gerar(tipo, opcoes) {
    if (tipo === "cpf") {
        return gerarCpf(opcoes.regiao);
    }
    if (tipo === "cnpj") {
        return gerarCnpj(false);
    }
    if (tipo === "cnpj-alfa") {
        return gerarCnpj(true);
    }
    return gerarEan13();
}

export function formatar(tipo, valor, comMascara) {
    if (!comMascara) {
        return valor;
    }
    if (tipo === "cpf") {
        return formatarCpf(valor);
    }
    if (tipo === "cnpj" || tipo === "cnpj-alfa") {
        return formatarCnpj(valor);
    }
    return valor; // EAN-13 não tem pontuação
}

// Descobre o tipo pelo tamanho e valida.
export function validarQualquer(valor) {
    const texto = valor.trim();
    const soDigitos = texto.replace(/\D/g, "");
    const alfanumerico = texto.toUpperCase().replace(/[^0-9A-Z]/g, "");

    if (/[A-Za-z]/.test(texto) && alfanumerico.length === 14) {
        return Object.assign({ tipo: "CNPJ" }, validarCnpj(texto));
    }
    if (soDigitos.length === 11) {
        return Object.assign({ tipo: "CPF" }, validarCpf(soDigitos));
    }
    if (soDigitos.length === 14) {
        return Object.assign({ tipo: "CNPJ" }, validarCnpj(soDigitos));
    }
    if (soDigitos.length === 13) {
        return Object.assign({ tipo: "EAN-13" }, validarEan13(soDigitos));
    }
    return { tipo: "?", valido: false, motivo: "tamanho não corresponde a CPF (11), CNPJ (14) ou EAN-13 (13)" };
}

/* ---------- Barras do EAN-13 (padrões L, G e R) ---------- */

const EAN_L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const EAN_G = ["0100111", "0110011", "0011011", "0100001", "0011101", "0111001", "0000101", "0010001", "0001001", "0010111"];
const EAN_R = ["1110010", "1100110", "1101100", "1000010", "1011100", "1001110", "1010000", "1000100", "1001000", "1110100"];
const EAN_PARIDADE = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];

export function barrasEan13(codigo) {
    const d = codigo.split("").map(Number);
    const paridade = EAN_PARIDADE[d[0]];
    let bits = "101";
    for (let i = 1; i <= 6; i++) {
        bits += paridade[i - 1] === "L" ? EAN_L[d[i]] : EAN_G[d[i]];
    }
    bits += "01010";
    for (let i = 7; i <= 12; i++) {
        bits += EAN_R[d[i]];
    }
    return bits + "101";
}
