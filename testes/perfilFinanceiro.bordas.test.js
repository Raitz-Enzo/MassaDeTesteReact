/* Casos de borda do perfil financeiro: varredura de todos os dias de três
   anos, entradas inválidas e invariantes extras. Rodar com: npm test */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
    CENARIOS, SITUACOES_FATURA, gerarPerfilFinanceiro, perfilParaCsv, lerDataReferencia, criarAleatorio, novaSeed
} from "../src/logica/perfilFinanceiro.js";

const centavos = (v) => Math.round(v * 100);
const dias = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000);
const temDuasCasas = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const mesesEntre = (a, b) => {
    const [ya, ma] = a.split("-").map(Number);
    const [yb, mb] = b.split("-").map(Number);
    return (yb - ya) * 12 + (mb - ma);
};

/* Confere todas as regras de um perfil de uma vez. Devolve a lista de
   problemas encontrados (vazia quando o perfil está coerente). */
function problemas(perfil) {
    const erros = [];
    const falha = (cond, msg) => { if (!cond) erros.push(msg); };
    const hoje = perfil.dataReferencia;
    const { limite, limiteUsado, limiteDisponivel, diaFechamento, diasParaVencimento } = perfil.cartao;

    falha(Number.isInteger(diaFechamento) && diaFechamento >= 1 && diaFechamento <= 31, "dia de fechamento fora de 1..31");
    falha(diasParaVencimento >= 7 && diasParaVencimento <= 10, "prazo de vencimento fora de 7..10");
    falha(limite > 0, "limite não positivo");
    falha(perfil.conta.saldo >= 0, "saldo negativo");
    for (const v of [limite, limiteUsado, limiteDisponivel, perfil.conta.saldo, perfil.faturaAtual.total])
        falha(temDuasCasas(v), `valor com mais de 2 casas: ${v}`);
    falha(centavos(limiteDisponivel) === centavos(limite) - centavos(limiteUsado), "disponível != limite - usado");

    // Limite por cenário
    if (perfil.cenario === "estourado") {
        falha(limiteUsado > limite, "estourado sem estouro");
        falha(limiteUsado <= limite * 1.26, "estouro acima de 125%");
    } else falha(limiteUsado <= limite, "usado acima do limite");
    if (perfil.cenario === "adimplente") falha(limiteUsado <= limite * 0.85 + 0.01, "adimplente acima de 85%");

    // Faturas: meses consecutivos, prazo fixo, situação coerente com as datas
    const faturas = perfil.faturas;
    faturas.forEach((f, i) => {
        falha(dias(f.vencimento, f.fechamento) === diasParaVencimento, `prazo errado em ${f.fechamento}`);
        if (i > 0) falha(mesesEntre(faturas[i - 1].fechamento, f.fechamento) === 1, `faturas não consecutivas em ${f.fechamento}`);
        falha(f.total >= 0 && temDuasCasas(f.total), `total inválido em ${f.fechamento}`);
        const s = f.situacao;
        if (s === SITUACOES_FATURA.paga || s === SITUACOES_FATURA.vencida) falha(f.vencimento < hoje, `${s} com vencimento futuro`);
        if (s === SITUACOES_FATURA.fechada) falha(f.fechamento < hoje && f.vencimento >= hoje, "fechada fora da janela");
        if (s === SITUACOES_FATURA.aberta) falha(f.fechamento >= hoje && f.fechamento === perfil.faturaAtual.fechamento, "aberta errada");
        if (s === SITUACOES_FATURA.futura) falha(f.fechamento > perfil.faturaAtual.fechamento, "futura antes da atual");
    });
    falha(faturas.filter((f) => f.situacao === SITUACOES_FATURA.aberta).length === 1, "precisa de exatamente uma fatura aberta");
    const atual = faturas.find((f) => f.situacao === SITUACOES_FATURA.aberta);
    falha(atual && centavos(atual.total) === centavos(perfil.faturaAtual.total), "fatura atual difere da lista");
    falha(centavos(perfil.faturaAtual.comprasDoCiclo) + centavos(perfil.faturaAtual.parcelasAnteriores) === centavos(perfil.faturaAtual.total),
        "compras do ciclo + parcelas != total");

    // A soma de todas as faturas é a soma de todas as compras
    const somaFaturas = faturas.reduce((s, f) => s + centavos(f.total), 0);
    const somaCompras = perfil.compras.reduce((s, c) => s + centavos(c.valor), 0);
    falha(somaFaturas === somaCompras, "soma das faturas != soma das compras");

    // Compras: ordenadas, numeradas, no passado, primeira fatura existente
    const fechamentos = new Set(faturas.map((f) => f.fechamento));
    perfil.compras.forEach((c, i) => {
        falha(c.id === i + 1, "ids fora de sequência");
        if (i > 0) falha(c.data >= perfil.compras[i - 1].data, "compras fora de ordem");
        falha(c.data < hoje && dias(hoje, c.data) <= 90, `compra fora da janela: ${c.data}`);
        falha(c.data >= perfil.conta.abertura, "compra antes da abertura da conta");
        falha(c.valor > 0 && temDuasCasas(c.valor), "valor de compra inválido");
        falha([1, 2, 3, 4, 5, 6, 10, 12].includes(c.parcelas), `parcelas inválidas: ${c.parcelas}`);
        falha(fechamentos.has(c.faturaInicial), "primeira fatura não está na lista");
        falha(c.faturaInicial >= c.data && dias(c.faturaInicial, c.data) <= 31, "primeira fatura longe da compra");
    });

    // Atraso
    const vencidas = faturas.filter((f) => f.situacao === SITUACOES_FATURA.vencida);
    if (perfil.cenario === "atrasada") {
        falha(perfil.atraso !== null && vencidas.length === 1, "atrasada sem uma fatura vencida");
        if (perfil.atraso) {
            falha(perfil.atraso.valor > 0 && perfil.atraso.diasAtraso > 0, "atraso sem valor ou sem dias");
            falha(dias(hoje, perfil.atraso.vencimento) === perfil.atraso.diasAtraso, "dias de atraso errados");
            // É a fatura vencida mais recente: as depois dela ainda não venceram.
            const depois = faturas.filter((f) => f.fechamento > perfil.atraso.fechamento && f.situacao === SITUACOES_FATURA.paga);
            falha(depois.length === 0, "há fatura paga depois da vencida");
        }
    } else falha(perfil.atraso === null && vencidas.length === 0, "atraso fora do cenário atrasada");

    if (perfil.cenario === "novo") {
        falha(perfil.compras.length === 0 && perfil.faturaAtual.total === 0, "cliente novo com histórico");
        falha(limite <= 1500, "limite alto para cliente novo");
        falha(perfil.conta.abertura < hoje && dias(hoje, perfil.conta.abertura) <= 20, "abertura do cliente novo fora de 1..20 dias");
    } else falha(perfil.compras.length > 0, "cenário com histórico sem compras");

    return erros;
}

describe("varredura diária", () => {
    test("todos os dias de 2026 a 2028, nos 4 cenários, com 3 seeds", () => {
        const falhas = [];
        const inicio = new Date(2026, 0, 1);
        for (let d = 0; d < 366 * 3; d++) {
            const hoje = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + d);
            for (const cenario of Object.keys(CENARIOS)) {
                for (const seed of ["A", "B", "C"]) {
                    const perfil = gerarPerfilFinanceiro({ cenario, seed, hoje });
                    const p = problemas(perfil);
                    if (p.length) falhas.push(`${perfil.dataReferencia} ${cenario} ${seed}: ${p.join("; ")}`);
                }
            }
        }
        assert.deepEqual(falhas.slice(0, 10), []);
    });

    test("todos os dias de fechamento (1 a 31) em todos os meses de 2027 e 2028", () => {
        const falhas = [];
        for (let mes = 0; mes < 24; mes++) {
            for (const diaDoMes of [1, 15, 28]) {
                const hoje = new Date(2027, mes, diaDoMes);
                for (let dia = 1; dia <= 31; dia++) {
                    for (const cenario of Object.keys(CENARIOS)) {
                        const perfil = gerarPerfilFinanceiro({ cenario, seed: "F" + dia, hoje, diaFechamento: dia });
                        const p = problemas(perfil);
                        if (p.length) falhas.push(`${perfil.dataReferencia} dia ${dia} ${cenario}: ${p.join("; ")}`);
                    }
                }
            }
        }
        assert.deepEqual(falhas.slice(0, 10), []);
    });

    test("hoje no próprio dia do fechamento: a fatura ainda está aberta", () => {
        const perfil = gerarPerfilFinanceiro({ seed: "x", hoje: new Date(2027, 4, 10), diaFechamento: 10 });
        assert.equal(perfil.faturaAtual.fechamento, "2027-05-10");
    });

    test("um dia depois do fechamento: a fatura atual é a do mês seguinte", () => {
        const perfil = gerarPerfilFinanceiro({ seed: "x", hoje: new Date(2027, 4, 11), diaFechamento: 10 });
        assert.equal(perfil.faturaAtual.fechamento, "2027-06-10");
    });

    test("fechamento no dia 31 com hoje em 30 de abril fecha no próprio dia 30", () => {
        const perfil = gerarPerfilFinanceiro({ seed: "x", hoje: new Date(2027, 3, 30), diaFechamento: 31 });
        assert.equal(perfil.faturaAtual.fechamento, "2027-04-30");
    });

    test("virada de ano: fechamento em janeiro do ano seguinte", () => {
        const perfil = gerarPerfilFinanceiro({ seed: "x", hoje: new Date(2026, 11, 31), diaFechamento: 5 });
        assert.equal(perfil.faturaAtual.fechamento, "2027-01-05");
        assert.equal(perfil.faturaAtual.vencimento > perfil.faturaAtual.fechamento, true);
    });
});

describe("entradas inválidas", () => {
    test("cenário inválido é recusado, inclusive nomes herdados de Object", () => {
        for (const cenario of [null, 1, "", "ADIMPLENTE", "toString", "__proto__", "constructor"]) {
            assert.throws(() => gerarPerfilFinanceiro({ cenario, seed: "x" }), /Cenário desconhecido/, String(cenario));
        }
    });

    test("dia de fechamento fora de 1..31 ou não inteiro é recusado", () => {
        for (const dia of [0, 32, -1, 15.5, "10", NaN, null]) {
            assert.throws(() => gerarPerfilFinanceiro({ seed: "x", diaFechamento: dia }), /Dia de fechamento/, String(dia));
        }
    });

    test("data de referência inválida é recusada com mensagem clara", () => {
        for (const hoje of [new Date("x"), "2027-02-30", "2027-13-01", "13/12/2026", "", 123, null, {}]) {
            assert.throws(() => gerarPerfilFinanceiro({ seed: "x", hoje }), /Data de referência inválida/, String(hoje));
        }
    });

    test("data de referência em texto AAAA-MM-DD equivale à Date local", () => {
        assert.deepEqual(gerarPerfilFinanceiro({ seed: "t", hoje: "2028-02-29" }),
            gerarPerfilFinanceiro({ seed: "t", hoje: new Date(2028, 1, 29) }));
        assert.equal(lerDataReferencia("2027-01-31").getDate(), 31);
    });

    test("hora do dia não muda o perfil", () => {
        const cedo = gerarPerfilFinanceiro({ seed: "h", hoje: new Date(2027, 6, 1, 0, 0, 1) });
        const tarde = gerarPerfilFinanceiro({ seed: "h", hoje: new Date(2027, 6, 1, 23, 59, 59) });
        assert.deepEqual(cedo, tarde);
    });

    test("seed vazia, só com espaços ou ausente gera uma seed nova e devolve qual foi", () => {
        for (const seed of [undefined, null, "", "   "]) {
            const perfil = gerarPerfilFinanceiro({ seed });
            assert.match(perfil.seed, /\S/);
            assert.deepEqual(gerarPerfilFinanceiro({ seed: perfil.seed, hoje: perfil.dataReferencia }), perfil);
        }
    });

    test("seed com espaços nas pontas é a mesma seed; número e texto equivalem", () => {
        const hoje = new Date(2027, 1, 1);
        assert.deepEqual(gerarPerfilFinanceiro({ seed: "  ABC ", hoje }), gerarPerfilFinanceiro({ seed: "ABC", hoje }));
        assert.deepEqual(gerarPerfilFinanceiro({ seed: 42, hoje }), gerarPerfilFinanceiro({ seed: "42", hoje }));
    });

    test("seeds com acentos, emoji e texto longo funcionam e são determinísticas", () => {
        const hoje = new Date(2027, 1, 1);
        for (const seed of ["ção", "😀", "x".repeat(500), "a|b", "0"]) {
            const a = gerarPerfilFinanceiro({ seed, hoje, cenario: "atrasada" });
            assert.deepEqual(problemas(a), []);
            assert.deepEqual(gerarPerfilFinanceiro({ seed, hoje, cenario: "atrasada" }), a);
        }
    });

    test("cliente incompleto não gera campos indefinidos no JSON", () => {
        const perfil = gerarPerfilFinanceiro({ seed: "c", cliente: {} });
        assert.deepEqual(perfil.titular, { nome: null, documento: null });
        assert.deepEqual(JSON.parse(JSON.stringify(perfil)).titular, { nome: null, documento: null });
        assert.equal(gerarPerfilFinanceiro({ seed: "c" }).titular, null);
    });

    test("o cliente não altera os números do perfil, só o titular", () => {
        const hoje = new Date(2027, 1, 1);
        const com = gerarPerfilFinanceiro({ seed: "k", hoje, cliente: { nome: "A", documento: "1" } });
        const sem = gerarPerfilFinanceiro({ seed: "k", hoje });
        assert.deepEqual({ ...com, titular: null }, sem);
    });

    test("cenários diferentes com a mesma seed não são cópias um do outro", () => {
        const hoje = new Date(2027, 1, 1);
        const a = gerarPerfilFinanceiro({ seed: "s", hoje, cenario: "adimplente" });
        const b = gerarPerfilFinanceiro({ seed: "s", hoje, cenario: "estourado" });
        assert.notDeepEqual(a.compras, b.compras);
    });
});

describe("repetição e distribuição", () => {
    test("gerar 2.000 vezes a mesma seed dá sempre o mesmo resultado", () => {
        const hoje = new Date(2027, 8, 9);
        const base = JSON.stringify(gerarPerfilFinanceiro({ seed: "R", hoje, cenario: "estourado" }));
        for (let i = 0; i < 2000; i++) assert.equal(JSON.stringify(gerarPerfilFinanceiro({ seed: "R", hoje, cenario: "estourado" })), base);
    });

    test("gerador aleatório fica em [0, 1) e inteiro respeita os limites", () => {
        const r = criarAleatorio("dist");
        let min = 1, max = 0;
        const contagem = Array(10).fill(0);
        for (let i = 0; i < 100000; i++) {
            const v = r.proximo();
            min = Math.min(min, v); max = Math.max(max, v);
            contagem[Math.floor(v * 10)]++;
            const n = r.inteiro(1, 31);
            assert.ok(n >= 1 && n <= 31 && Number.isInteger(n));
        }
        assert.ok(min >= 0 && max < 1);
        // Distribuição razoavelmente uniforme: cada décimo entre 9% e 11%.
        for (const c of contagem) assert.ok(c > 9000 && c < 11000, String(c));
    });

    test("em muitas seeds aparecem compras parceladas, faturas fechadas a vencer e fechamentos de 29 a 31", () => {
        let parceladas = 0, fechadas = 0, fimDeMes = 0;
        for (let i = 0; i < 300; i++) {
            const p = gerarPerfilFinanceiro({ seed: "d" + i, hoje: new Date(2027, 2, 3) });
            if (p.compras.some((c) => c.parcelas > 1)) parceladas++;
            if (p.faturas.some((f) => f.situacao === SITUACOES_FATURA.fechada)) fechadas++;
            if (p.cartao.diaFechamento >= 29) fimDeMes++;
        }
        assert.ok(parceladas > 150, `parceladas ${parceladas}`);
        assert.ok(fechadas > 10, `fechadas ${fechadas}`);
        assert.ok(fimDeMes > 10, `fim de mês ${fimDeMes}`);
    });
});

describe("seed nova a cada cliente", () => {
    test("novaSeed gera códigos curtos, legíveis e praticamente sem repetição", () => {
        const seeds = Array.from({ length: 5000 }, () => novaSeed());
        for (const s of seeds) assert.match(s, /^[2-9A-HJKMNP-Z]{6}$/);
        assert.ok(new Set(seeds).size >= 4990, `repetidas: ${5000 - new Set(seeds).size}`);
    });

    test("clientes seguidos, cada um com sua seed sorteada, recebem perfis diferentes", () => {
        const hoje = new Date(2027, 5, 1);
        const perfis = Array.from({ length: 200 }, () => JSON.stringify(gerarPerfilFinanceiro({ seed: novaSeed(), hoje }).compras));
        assert.ok(new Set(perfis).size >= 199);
    });

    test("a seed sorteada para o cliente reproduz o mesmo perfil ao gerar de novo", () => {
        const hoje = new Date(2027, 5, 1);
        for (let i = 0; i < 50; i++) {
            const seed = novaSeed();
            for (const cenario of Object.keys(CENARIOS)) {
                assert.deepEqual(gerarPerfilFinanceiro({ seed, cenario, hoje }), gerarPerfilFinanceiro({ seed: ` ${seed} `, cenario, hoje }));
            }
        }
    });
});

describe("exportação", () => {
    test("CSV não quebra colunas: nenhum campo tem ponto e vírgula ou quebra de linha", () => {
        for (const cenario of Object.keys(CENARIOS)) {
            for (let i = 0; i < 50; i++) {
                const perfil = gerarPerfilFinanceiro({ cenario, seed: "csv" + i, hoje: new Date(2027, 0, 20) });
                const linhas = perfilParaCsv(perfil).split("\r\n");
                assert.equal(linhas.length, perfil.compras.length + 1);
                for (const l of linhas) assert.equal(l.split(";").length, 7);
                linhas.slice(1).forEach((l, j) => {
                    const campos = l.split(";");
                    assert.equal(campos[3], perfil.compras[j].valor.toFixed(2).replace(".", ","));
                    assert.equal(Number(campos[4]), perfil.compras[j].parcelas);
                });
            }
        }
    });

    test("CSV do cliente novo tem só o cabeçalho", () => {
        const csv = perfilParaCsv(gerarPerfilFinanceiro({ cenario: "novo", seed: "n" }));
        assert.equal(csv.split("\r\n").length, 1);
    });
});
