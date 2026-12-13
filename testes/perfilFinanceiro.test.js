/* Regras de coerência do perfil financeiro. Rodar com: npm test
   Cada regra roda sobre centenas de perfis (seeds x cenários x datas de
   referência), incluindo virada de ano, fevereiro bissexto e fins de mês. */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
    CENARIOS, gerarPerfilFinanceiro, perfilParaCsv, diaNoMes, dividirParcelas, paraISO
} from "../src/logica/perfilFinanceiro.js";

const DATAS = [
    new Date(2026, 11, 13), new Date(2026, 11, 31), new Date(2027, 0, 1), new Date(2027, 0, 31),
    new Date(2027, 1, 28), new Date(2028, 1, 29), new Date(2027, 2, 1), new Date(2027, 3, 30),
    new Date(2027, 6, 15)
];
const SEEDS = Array.from({ length: 30 }, (_, i) => "seed-" + i);

const centavos = (v) => Math.round(v * 100);
const isoLocal = (d) => paraISO(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
const somarDiasIso = (iso, dias) => paraISO(new Date(Date.parse(iso) + dias * 86400000));

function* todosOsPerfis(cenarios = Object.keys(CENARIOS)) {
    for (const cenario of cenarios)
        for (const hoje of DATAS)
            for (const seed of SEEDS)
                yield { perfil: gerarPerfilFinanceiro({ cenario, seed, hoje }), hoje: isoLocal(hoje), cenario, seed };
}

// Cálculo independente do gerador: fechamento de um mês com dia ajustado ao fim do mês.
function fechamentoDoMes(ano, mes, dia) {
    const d = new Date(Date.UTC(ano, mes, 1));
    const ultimo = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    return paraISO(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), Math.min(dia, ultimo))));
}
// Fechamento da fatura em que cai a parcela i (0 = primeira) de uma compra.
function fechamentoDaParcela(dataIso, diaFechamento, i) {
    const [a, m] = dataIso.split("-").map(Number);
    const noMes = fechamentoDoMes(a, m - 1, diaFechamento);
    const deslocamento = dataIso <= noMes ? 0 : 1;
    return fechamentoDoMes(a, m - 1 + deslocamento + i, diaFechamento);
}
function valoresDasParcelas(compra) {
    const n = compra.parcelas;
    const resto = centavos(compra.valor) - centavos(compra.valorParcela) * (n - 1);
    return [resto, ...Array(n - 1).fill(centavos(compra.valorParcela))];
}

function datasValidas(perfil) {
    const datas = [
        perfil.dataReferencia, perfil.conta.abertura, perfil.faturaAtual.fechamento, perfil.faturaAtual.vencimento,
        ...perfil.compras.flatMap((c) => [c.data, c.faturaInicial]),
        ...perfil.faturas.flatMap((f) => [f.fechamento, f.vencimento]),
        ...(perfil.atraso ? [perfil.atraso.fechamento, perfil.atraso.vencimento] : [])
    ];
    return datas.every((iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso) && paraISO(new Date(iso + "T00:00:00Z")) === iso);
}

describe("datas do ciclo", () => {
    test("vencimento é sempre depois do fechamento", () => {
        for (const { perfil } of todosOsPerfis()) {
            assert.ok(perfil.faturaAtual.vencimento > perfil.faturaAtual.fechamento);
            for (const f of perfil.faturas) assert.ok(f.vencimento > f.fechamento, `${f.fechamento} -> ${f.vencimento}`);
            if (perfil.atraso) assert.ok(perfil.atraso.vencimento > perfil.atraso.fechamento);
        }
    });

    test("dias 29 a 31 caem no último dia em meses curtos", () => {
        assert.equal(paraISO(diaNoMes(2027, 1, 31)), "2027-02-28");
        assert.equal(paraISO(diaNoMes(2027, 1, 29)), "2027-02-28");
        assert.equal(paraISO(diaNoMes(2028, 1, 30)), "2028-02-29");
        assert.equal(paraISO(diaNoMes(2028, 1, 29)), "2028-02-29");
        assert.equal(paraISO(diaNoMes(2027, 3, 31)), "2027-04-30");
        assert.equal(paraISO(diaNoMes(2026, 12, 31)), "2027-01-31"); // mês 12 vira janeiro do ano seguinte
        assert.equal(paraISO(diaNoMes(2027, -1, 31)), "2026-12-31");
    });

    test("fechamento no dia 31 gera datas válidas em fevereiro, inclusive bissexto", () => {
        for (const hoje of [new Date(2027, 1, 10), new Date(2028, 1, 10), new Date(2027, 2, 15), new Date(2028, 2, 15)]) {
            for (const dia of [29, 30, 31]) {
                for (const cenario of Object.keys(CENARIOS)) {
                    const perfil = gerarPerfilFinanceiro({ cenario, seed: "fev", hoje, diaFechamento: dia });
                    assert.ok(datasValidas(perfil));
                    for (const f of perfil.faturas) {
                        const [a, m] = f.fechamento.split("-").map(Number);
                        assert.equal(f.fechamento, fechamentoDoMes(a, m - 1, dia));
                    }
                }
            }
        }
        const fev = gerarPerfilFinanceiro({ seed: "x", hoje: new Date(2028, 1, 10), diaFechamento: 31 });
        assert.equal(fev.faturaAtual.fechamento, "2028-02-29");
    });

    test("todas as datas são datas de calendário válidas", () => {
        for (const { perfil } of todosOsPerfis()) assert.ok(datasValidas(perfil));
    });
});

describe("limite", () => {
    test("total usado não passa do limite, exceto no cenário estourado", () => {
        for (const { perfil, cenario } of todosOsPerfis()) {
            const { limite, limiteUsado, limiteDisponivel } = perfil.cartao;
            assert.equal(centavos(limiteDisponivel), centavos(limite) - centavos(limiteUsado));
            if (cenario === "estourado") assert.ok(limiteUsado > limite, `${limiteUsado} <= ${limite}`);
            else assert.ok(limiteUsado <= limite, `${cenario}: ${limiteUsado} > ${limite}`);
        }
    });

    test("total usado é a soma das parcelas que ainda não foram pagas", () => {
        for (const { perfil } of todosOsPerfis()) {
            const pagas = new Set(perfil.faturas.filter((f) => f.situacao === "Paga").map((f) => f.fechamento));
            const { diaFechamento } = perfil.cartao;
            let emAberto = 0;
            for (const c of perfil.compras) {
                valoresDasParcelas(c).forEach((v, i) => {
                    if (!pagas.has(fechamentoDaParcela(c.data, diaFechamento, i))) emAberto += v;
                });
            }
            assert.equal(centavos(perfil.cartao.limiteUsado), emAberto);
        }
    });
});

describe("fatura", () => {
    test("fatura atual = compras do ciclo + parcelas de compras anteriores", () => {
        for (const { perfil } of todosOsPerfis()) {
            const { fechamento } = perfil.faturaAtual;
            const { diaFechamento } = perfil.cartao;
            let doCiclo = 0, anteriores = 0;
            for (const c of perfil.compras) {
                valoresDasParcelas(c).forEach((v, i) => {
                    if (fechamentoDaParcela(c.data, diaFechamento, i) !== fechamento) return;
                    if (fechamentoDaParcela(c.data, diaFechamento, 0) === fechamento) doCiclo += v;
                    else anteriores += v;
                });
            }
            assert.equal(centavos(perfil.faturaAtual.comprasDoCiclo), doCiclo);
            assert.equal(centavos(perfil.faturaAtual.parcelasAnteriores), anteriores);
            assert.equal(centavos(perfil.faturaAtual.total), doCiclo + anteriores);
            const lancamentos = perfil.faturaAtual.lancamentos.reduce((s, l) => s + centavos(l.valor), 0);
            assert.equal(lancamentos, centavos(perfil.faturaAtual.total));
        }
    });

    test("parcelas somam o valor da compra", () => {
        for (const { perfil } of todosOsPerfis()) {
            for (const c of perfil.compras) {
                const parcelas = valoresDasParcelas(c);
                assert.equal(parcelas.reduce((a, b) => a + b, 0), centavos(c.valor));
                assert.ok(parcelas.every((p) => p > 0));
            }
        }
        assert.deepEqual(dividirParcelas(100000, 3), [33334, 33333, 33333]);
    });

    test("fatura atual é a aberta: fecha hoje ou depois, em até um mês", () => {
        for (const { perfil, hoje } of todosOsPerfis()) {
            assert.ok(perfil.faturaAtual.fechamento >= hoje);
            assert.ok(perfil.faturaAtual.fechamento <= somarDiasIso(hoje, 31));
        }
    });
});

describe("passado e data de referência", () => {
    test("compras e atraso estão sempre no passado, nos últimos 90 dias", () => {
        for (const { perfil, hoje } of todosOsPerfis()) {
            assert.equal(perfil.dataReferencia, hoje);
            assert.ok(perfil.conta.abertura < hoje);
            for (const c of perfil.compras) {
                assert.ok(c.data < hoje, `compra ${c.data} não é anterior a ${hoje}`);
                assert.ok(c.data >= somarDiasIso(hoje, -90));
                assert.ok(c.data >= perfil.conta.abertura);
            }
            if (perfil.atraso) {
                assert.ok(perfil.atraso.vencimento < hoje);
                assert.ok(perfil.atraso.diasAtraso > 0);
                assert.equal(perfil.atraso.vencimento, somarDiasIso(hoje, -perfil.atraso.diasAtraso));
            }
        }
    });

    test("datas acompanham a data de referência", () => {
        const a = gerarPerfilFinanceiro({ seed: "rel", hoje: new Date(2027, 0, 10) });
        const b = gerarPerfilFinanceiro({ seed: "rel", hoje: new Date(2027, 4, 10) });
        assert.equal(a.dataReferencia, "2027-01-10");
        assert.equal(b.dataReferencia, "2027-05-10");
        assert.ok(b.compras.every((c) => c.data > "2027-02-08"));
    });

    test("sem data informada, usa o dia de hoje", () => {
        const perfil = gerarPerfilFinanceiro({ seed: "agora" });
        assert.equal(perfil.dataReferencia, isoLocal(new Date()));
    });
});

describe("cenários", () => {
    test("só o cenário atrasada tem fatura vencida, e ela tem valor", () => {
        for (const { perfil, cenario } of todosOsPerfis()) {
            const vencidas = perfil.faturas.filter((f) => f.situacao.startsWith("Vencida"));
            if (cenario === "atrasada") {
                assert.ok(perfil.atraso && perfil.atraso.valor > 0);
                assert.equal(vencidas.length, 1);
                assert.equal(vencidas[0].total, perfil.atraso.valor);
            } else {
                assert.equal(perfil.atraso, null);
                assert.equal(vencidas.length, 0);
            }
        }
    });

    test("cliente novo não tem histórico", () => {
        for (const { perfil, hoje } of todosOsPerfis(["novo"])) {
            assert.equal(perfil.compras.length, 0);
            assert.equal(perfil.faturaAtual.total, 0);
            assert.equal(perfil.cartao.limiteUsado, 0);
            assert.ok(perfil.conta.abertura >= somarDiasIso(hoje, -30));
        }
    });

    test("cenário desconhecido é recusado", () => {
        assert.throws(() => gerarPerfilFinanceiro({ cenario: "inexistente" }));
    });
});

describe("seed e exportação", () => {
    test("mesma seed, cenário e data geram o mesmo perfil", () => {
        for (const cenario of Object.keys(CENARIOS)) {
            const hoje = new Date(2027, 2, 5);
            assert.deepEqual(gerarPerfilFinanceiro({ cenario, seed: "ABC123", hoje }),
                gerarPerfilFinanceiro({ cenario, seed: "ABC123", hoje }));
        }
    });

    test("seeds diferentes geram perfis diferentes", () => {
        const hoje = new Date(2027, 2, 5);
        const perfis = SEEDS.map((seed) => JSON.stringify(gerarPerfilFinanceiro({ seed, hoje }).compras));
        assert.equal(new Set(perfis).size, SEEDS.length);
    });

    test("perfil fica ligado ao cliente gerado", () => {
        const perfil = gerarPerfilFinanceiro({ seed: "c", cliente: { nome: "Fulano de Teste", documento: "000.000.001-91", email: "x" } });
        assert.deepEqual(perfil.titular, { nome: "Fulano de Teste", documento: "000.000.001-91" });
        assert.equal(perfil.sintetico, true);
    });

    test("CSV tem cabeçalho e uma linha por compra, com vírgula decimal", () => {
        const perfil = gerarPerfilFinanceiro({ seed: "csv", hoje: new Date(2027, 2, 5) });
        const linhas = perfilParaCsv(perfil).split("\r\n");
        assert.equal(linhas.length, perfil.compras.length + 1);
        assert.ok(linhas[0].startsWith("Data;Descrição;"));
        const primeira = linhas[1].split(";");
        assert.equal(primeira.length, 7);
        assert.match(primeira[3], /^\d+,\d{2}$/);
    });

    test("JSON exportado volta ao mesmo perfil", () => {
        const perfil = gerarPerfilFinanceiro({ seed: "json", cenario: "atrasada" });
        assert.deepEqual(JSON.parse(JSON.stringify(perfil)), perfil);
    });
});
