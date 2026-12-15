/* Perfil financeiro fictício para testes: limite, ciclo do cartão, compras,
   fatura, atraso e saldo em conta. Funções puras, sem DOM e sem React.

   Tudo é sintético e coerente entre si, nesta ordem:
   1. limite e ciclo (dia de fechamento e dias até o vencimento);
   2. compras dos últimos 90 dias, à vista ou parceladas;
   3. cada parcela cai na fatura do ciclo correspondente, e a fatura atual
      é a soma dos lançamentos do ciclo (nunca um valor sorteado solto);
   4. no cenário "atrasada", a última fatura vencida fica sem pagamento.

   As datas são relativas à data de referência (hoje, por padrão) e a mesma
   seed com o mesmo cenário e a mesma data gera sempre o mesmo perfil.
   Internamente os valores são inteiros em centavos; a saída é em reais. */

export const CENARIOS = {
    adimplente: { nome: "Adimplente", descricao: "Faturas pagas em dia e limite com folga." },
    atrasada: { nome: "Parcela atrasada", descricao: "A última fatura vencida não foi paga." },
    estourado: { nome: "Limite estourado", descricao: "O total usado passa do limite do cartão." },
    novo: { nome: "Cliente novo sem histórico", descricao: "Conta aberta há poucos dias, sem compras." }
};

export const SITUACOES_FATURA = {
    paga: "Paga",
    vencida: "Vencida, sem pagamento",
    fechada: "Fechada, a vencer",
    aberta: "Aberta (atual)",
    futura: "Futura (parcelas a vencer)"
};

const CATEGORIAS = [
    { nome: "Mercado", lojas: ["Mercado Bom Preço", "Supermercado Central", "Atacado do Bairro"], min: 40, max: 650, parcela: false },
    { nome: "Combustível", lojas: ["Posto Rota Sul", "Auto Posto Estrela"], min: 80, max: 380, parcela: false },
    { nome: "Farmácia", lojas: ["Farmácia Saúde Já", "Drogaria Popular"], min: 15, max: 220, parcela: false },
    { nome: "Restaurante", lojas: ["Restaurante Sabor Caseiro", "Pizzaria Forno a Lenha", "Lanchonete da Praça"], min: 25, max: 260, parcela: false },
    { nome: "Assinatura", lojas: ["Streaming Filmes+", "Música Online", "Nuvem de Arquivos"], min: 15, max: 60, parcela: false },
    { nome: "Vestuário", lojas: ["Loja Moda Viva", "Calçados Passo Certo"], min: 70, max: 900, parcela: true },
    { nome: "Eletrônicos", lojas: ["Eletro Center", "Info Shop Digital"], min: 250, max: 4500, parcela: true },
    { nome: "Casa", lojas: ["Casa & Construção", "Móveis Bem Morar"], min: 120, max: 3200, parcela: true },
    { nome: "Viagem", lojas: ["Viaje Fácil Turismo", "Hotel Recanto Azul"], min: 300, max: 3800, parcela: true }
];

const OPCOES_PARCELAS = [2, 3, 4, 5, 6, 10, 12];
const DIA_MS = 86400000;
const JANELA_COMPRAS = 90; // dias para trás

/* ---------- Seed e números pseudoaleatórios ---------- */

// Hash de texto para 32 bits (variação do cyrb53), usado para semear o gerador.
function hashTexto(texto) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < texto.length; i++) {
        const c = texto.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 2654435761);
        h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    return h1 >>> 0;
}

// Gerador mulberry32: rápido, determinístico e suficiente para massa de teste.
export function criarAleatorio(seed) {
    let estado = hashTexto(String(seed));
    const proximo = () => {
        estado = (estado + 0x6d2b79f5) >>> 0;
        let t = estado;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
        proximo,
        inteiro: (min, max) => min + Math.floor(proximo() * (max - min + 1)),
        escolher: (lista) => lista[Math.floor(proximo() * lista.length)],
        chance: (p) => proximo() < p
    };
}

// Seed curta para mostrar na tela e digitar de novo: 6 caracteres sem 0/O e 1/I/L.
const ALFABETO_SEED = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export function novaSeed() {
    let seed = "";
    for (let i = 0; i < 6; i++) seed += ALFABETO_SEED[Math.floor(Math.random() * ALFABETO_SEED.length)];
    return seed;
}

/* ---------- Datas (sempre em UTC, meia-noite, para não sofrer com horário de verão) ---------- */

export function ultimoDiaDoMes(ano, mes) {
    return new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
}

// Dia "dia" do mês (mes pode passar de 11 ou ser negativo). Se o mês não tem
// esse dia (31 em abril, 30 em fevereiro), usa o último dia do mês.
export function diaNoMes(ano, mes, dia) {
    const base = new Date(Date.UTC(ano, mes, 1));
    const a = base.getUTCFullYear();
    const m = base.getUTCMonth();
    return new Date(Date.UTC(a, m, Math.min(dia, ultimoDiaDoMes(a, m))));
}

export function somarDias(data, dias) {
    return new Date(data.getTime() + dias * DIA_MS);
}

export function diferencaEmDias(a, b) {
    return Math.round((a.getTime() - b.getTime()) / DIA_MS);
}

export function paraISO(data) {
    return data.toISOString().slice(0, 10);
}

// Data local do usuário (ano, mês, dia) convertida para meia-noite UTC.
export function normalizarData(data) {
    return new Date(Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()));
}

/* ---------- Ciclo do cartão ----------
   O ciclo 0 é a fatura aberta: vai do dia seguinte ao último fechamento
   até o próximo fechamento (inclusive). Ciclos negativos já fecharam;
   positivos são futuros e só recebem parcelas. */
export function criarCiclo(hoje, diaFechamento, diasParaVencimento) {
    let ano = hoje.getUTCFullYear();
    let mes = hoje.getUTCMonth();
    if (diaNoMes(ano, mes, diaFechamento) < hoje) mes += 1;
    const ref = new Date(Date.UTC(ano, mes, 1));
    ano = ref.getUTCFullYear();
    mes = ref.getUTCMonth();

    const fechamento = (k) => diaNoMes(ano, mes + k, diaFechamento);
    const vencimento = (k) => somarDias(fechamento(k), diasParaVencimento);
    const cicloDe = (data) => {
        const meses = (data.getUTCFullYear() - ano) * 12 + (data.getUTCMonth() - mes);
        const f = diaNoMes(data.getUTCFullYear(), data.getUTCMonth(), diaFechamento);
        return data <= f ? meses : meses + 1;
    };
    return { fechamento, vencimento, cicloDe };
}

/* ---------- Valores ---------- */

const reais = (centavos) => Math.round(centavos) / 100;

// Divide em parcelas inteiras de centavos; a diferença fica na primeira.
export function dividirParcelas(totalCentavos, n) {
    const base = Math.floor(totalCentavos / n);
    const parcelas = Array(n).fill(base);
    parcelas[0] += totalCentavos - base * n;
    return parcelas;
}

function valorEmCentavos(aleatorio, min, max) {
    // Valores "de vitrine": 129,90, 47,35... nunca múltiplos redondos demais.
    return aleatorio.inteiro(min * 100, max * 100);
}

/* ---------- Gerador ---------- */

// Aceita Date ou texto "AAAA-MM-DD" (lido como data local). Recusa o resto com mensagem clara.
export function lerDataReferencia(hoje) {
    if (typeof hoje === "string") {
        const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(hoje);
        if (partes) {
            const [a, m, d] = partes.slice(1).map(Number);
            const data = new Date(a, m - 1, d);
            if (data.getFullYear() === a && data.getMonth() === m - 1 && data.getDate() === d) return data;
        }
        throw new Error("Data de referência inválida: " + hoje);
    }
    if (!(hoje instanceof Date) || isNaN(hoje.getTime())) throw new Error("Data de referência inválida: " + hoje);
    return hoje;
}

/**
 * Gera um perfil financeiro fictício.
 * @param {object} opcoes
 * @param {string} opcoes.cenario adimplente | atrasada | estourado | novo
 * @param {string} [opcoes.seed] mesma seed + mesmo cenário + mesma data => mesmo perfil
 * @param {Date} [opcoes.hoje] data de referência (padrão: agora)
 * @param {object} [opcoes.cliente] cliente gerado ({ nome, documento }) para ligar o perfil
 * @param {number} [opcoes.diaFechamento] força o dia de fechamento (1 a 31), útil em testes
 */
export function gerarPerfilFinanceiro({ cenario = "adimplente", seed, hoje = new Date(), cliente = null, diaFechamento } = {}) {
    if (typeof cenario !== "string" || !Object.hasOwn(CENARIOS, cenario)) throw new Error("Cenário desconhecido: " + cenario);
    if (diaFechamento !== undefined && !(Number.isInteger(diaFechamento) && diaFechamento >= 1 && diaFechamento <= 31)) {
        throw new Error("Dia de fechamento deve ser um inteiro de 1 a 31: " + diaFechamento);
    }
    seed = seed === undefined || seed === null || String(seed).trim() === "" ? novaSeed() : String(seed).trim();
    const aleatorio = criarAleatorio(seed + "|" + cenario);
    const dataRef = normalizarData(lerDataReferencia(hoje));

    // 1. Limite e ciclo
    const limite = cenario === "novo"
        ? aleatorio.inteiro(3, 15) * 10000            // R$ 300 a R$ 1.500
        : aleatorio.inteiro(15, 120) * 10000;         // R$ 1.500 a R$ 12.000
    const fechamentoDia = diaFechamento ?? aleatorio.inteiro(1, 31);
    const diasParaVencimento = aleatorio.inteiro(7, 10);
    const ciclo = criarCiclo(dataRef, fechamentoDia, diasParaVencimento);

    const abertura = cenario === "novo"
        ? somarDias(dataRef, -aleatorio.inteiro(1, 20))
        : somarDias(dataRef, -aleatorio.inteiro(365, 2500));

    // Ciclo da fatura que fica sem pagamento no cenário "atrasada":
    // a mais recente que já fechou e cujo vencimento já passou.
    let cicloVencido = null;
    if (cenario === "atrasada") {
        cicloVencido = -1;
        while (ciclo.vencimento(cicloVencido) >= dataRef) cicloVencido -= 1;
    }

    const situacaoDoCiclo = (k) => {
        if (k > 0) return "futura";
        if (k === 0) return "aberta";
        if (ciclo.vencimento(k) >= dataRef) return "fechada";
        return k === cicloVencido ? "vencida" : "paga";
    };
    const emAberto = (k) => situacaoDoCiclo(k) !== "paga";

    // Total usado do limite: tudo que ainda não foi pago (fatura vencida,
    // fechada a vencer, aberta e parcelas futuras).
    const usoDe = (lista) => lista.reduce((soma, compra) => soma + compra.parcelasCentavos
        .reduce((s, valor, i) => (emAberto(compra.ciclo + i) ? s + valor : s), 0), 0);

    // 2. Compras dos últimos 90 dias
    const candidatas = [];
    const criarCompra = (data, categoria, totalCentavos, nParcelas) => ({
        data,
        ciclo: ciclo.cicloDe(data),
        categoria: categoria.nome,
        descricao: aleatorio.escolher(categoria.lojas),
        totalCentavos,
        parcelasCentavos: dividirParcelas(totalCentavos, nParcelas)
    });
    const sortearCompra = (data, categorias = CATEGORIAS) => {
        const categoria = aleatorio.escolher(categorias);
        const total = valorEmCentavos(aleatorio, categoria.min, categoria.max);
        const parcelas = categoria.parcela && total >= 30000 && aleatorio.chance(0.7)
            ? aleatorio.escolher(OPCOES_PARCELAS) : 1;
        return criarCompra(data, categoria, total, parcelas);
    };
    const diaPassado = () => somarDias(dataRef, -aleatorio.inteiro(1, JANELA_COMPRAS));

    const compras = [];
    if (cenario !== "novo") {
        // No atraso, garante ao menos uma compra à vista (de até R$ 650, abaixo
        // de qualquer limite) na fatura que ficou sem pagamento.
        if (cicloVencido !== null) {
            const data = somarDias(ciclo.fechamento(cicloVencido), -aleatorio.inteiro(0, 15));
            compras.push(sortearCompra(data, CATEGORIAS.filter((c) => !c.parcela)));
        }
        const quantidade = aleatorio.inteiro(8, 20);
        for (let i = 0; i < quantidade; i++) candidatas.push(sortearCompra(diaPassado()));
        candidatas.sort((a, b) => a.data - b.data);

        // Folga: o adimplente fica abaixo de 85% do limite; os outros, até 100%.
        const teto = cenario === "adimplente" ? Math.floor(limite * 0.85) : limite;
        for (const compra of candidatas) {
            if (usoDe([...compras, compra]) <= teto) compras.push(compra);
        }

        // Estouro: uma compra à vista ontem (sempre numa fatura em aberto)
        // que leva o uso a 105%-125% do limite.
        if (cenario === "estourado") {
            const falta = limite - usoDe(compras);
            const excesso = Math.round(limite * aleatorio.inteiro(5, 25) / 100);
            const categoria = CATEGORIAS.find((c) => c.nome === "Eletrônicos");
            compras.push(criarCompra(somarDias(dataRef, -1), categoria, falta + excesso, 1));
        }
        compras.sort((a, b) => a.data - b.data);
    }

    // 3. Lançamentos por ciclo e faturas
    const lancamentos = compras.flatMap((compra, indice) => compra.parcelasCentavos.map((valor, i) => ({
        compra: indice + 1,
        ciclo: compra.ciclo + i,
        descricao: compra.descricao,
        parcela: compra.parcelasCentavos.length > 1 ? `${i + 1}/${compra.parcelasCentavos.length}` : "à vista",
        valorCentavos: valor
    })));

    // Todos os ciclos do primeiro ao último lançamento, sem buracos: um mês
    // sem compras aparece com fatura zerada em vez de sumir da lista.
    const comLancamento = lancamentos.map((l) => l.ciclo);
    const primeiro = Math.min(0, ...comLancamento);
    const ultimo = Math.max(0, ...comLancamento);
    const ciclos = Array.from({ length: ultimo - primeiro + 1 }, (_, i) => primeiro + i);

    const faturas = ciclos.map((k) => {
        const doCiclo = lancamentos.filter((l) => l.ciclo === k);
        return {
            ciclo: k,
            fechamento: paraISO(ciclo.fechamento(k)),
            vencimento: paraISO(ciclo.vencimento(k)),
            situacao: SITUACOES_FATURA[situacaoDoCiclo(k)],
            total: reais(doCiclo.reduce((s, l) => s + l.valorCentavos, 0))
        };
    });

    const doCicloAtual = lancamentos.filter((l) => l.ciclo === 0);
    const comprasDoCiclo = doCicloAtual.filter((l) => compras[l.compra - 1].ciclo === 0);
    const parcelasAnteriores = doCicloAtual.filter((l) => compras[l.compra - 1].ciclo < 0);
    const soma = (lista) => lista.reduce((s, l) => s + l.valorCentavos, 0);

    const usado = usoDe(compras);

    // 4. Atraso
    let atraso = null;
    if (cicloVencido !== null) {
        const vencimento = ciclo.vencimento(cicloVencido);
        atraso = {
            fechamento: paraISO(ciclo.fechamento(cicloVencido)),
            vencimento: paraISO(vencimento),
            diasAtraso: diferencaEmDias(dataRef, vencimento),
            valor: reais(soma(lancamentos.filter((l) => l.ciclo === cicloVencido)))
        };
    }

    // Saldo em conta (opcional, simples): independe do cartão.
    const faixasSaldo = { adimplente: [500, 15000], atrasada: [0, 300], estourado: [0, 800], novo: [0, 500] };
    const [saldoMin, saldoMax] = faixasSaldo[cenario];

    return {
        seed,
        cenario,
        cenarioNome: CENARIOS[cenario].nome,
        dataReferencia: paraISO(dataRef),
        sintetico: true,
        titular: cliente ? { nome: cliente.nome ?? null, documento: cliente.documento ?? null } : null,
        conta: {
            abertura: paraISO(abertura),
            saldo: reais(valorEmCentavos(aleatorio, saldoMin, saldoMax))
        },
        cartao: {
            limite: reais(limite),
            diaFechamento: fechamentoDia,
            diasParaVencimento,
            limiteUsado: reais(usado),
            limiteDisponivel: reais(limite - usado)
        },
        faturaAtual: {
            fechamento: paraISO(ciclo.fechamento(0)),
            vencimento: paraISO(ciclo.vencimento(0)),
            comprasDoCiclo: reais(soma(comprasDoCiclo)),
            parcelasAnteriores: reais(soma(parcelasAnteriores)),
            total: reais(soma(doCicloAtual)),
            lancamentos: doCicloAtual.map((l) => ({
                data: paraISO(compras[l.compra - 1].data),
                descricao: l.descricao,
                parcela: l.parcela,
                valor: reais(l.valorCentavos)
            }))
        },
        faturas,
        compras: compras.map((c, i) => ({
            id: i + 1,
            data: paraISO(c.data),
            descricao: c.descricao,
            categoria: c.categoria,
            valor: reais(c.totalCentavos),
            parcelas: c.parcelasCentavos.length,
            valorParcela: reais(c.parcelasCentavos[c.parcelasCentavos.length - 1]),
            faturaInicial: paraISO(ciclo.fechamento(c.ciclo))
        })),
        atraso
    };
}

/* ---------- Exportação ---------- */

const formatoBR = (valor) => valor.toFixed(2).replace(".", ",");

// CSV das compras (separador ";" e vírgula decimal, como o Excel em português espera).
export function perfilParaCsv(perfil) {
    const cabecalho = ["Data", "Descrição", "Categoria", "Valor", "Parcelas", "Valor da parcela", "Primeira fatura (fechamento)"];
    const linhas = perfil.compras.map((c) => [c.data, c.descricao, c.categoria, formatoBR(c.valor), c.parcelas, formatoBR(c.valorParcela), c.faturaInicial]);
    return [cabecalho, ...linhas].map((campos) => campos.join(";")).join("\r\n");
}

export function perfilParaJson(perfil) {
    return JSON.stringify(perfil, null, 2);
}
