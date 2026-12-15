import { useState } from "react";
import { CENARIOS, gerarPerfilFinanceiro, novaSeed, perfilParaCsv, perfilParaJson } from "../../logica/perfilFinanceiro.js";
import { baixarArquivo, nomeArquivo } from "../../utils/navegador.js";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dataBR = (iso) => iso.split("-").reverse().join("/");

/* Módulo opcional do cliente fictício: gera um perfil financeiro sintético
   ligado ao cliente atual. A regra fica em logica/perfilFinanceiro.js.
   O componente é recriado a cada cliente gerado (key no pai), então cada
   cliente novo começa com uma seed nova, visível e editável no campo. */
export default function PerfilFinanceiro({ cliente, onCopiar }) {
    const [cenario, setCenario] = useState("adimplente");
    const [seed, setSeed] = useState(novaSeed);
    const [perfil, setPerfil] = useState(null);

    function aoGerar(evento) {
        evento.preventDefault();
        const seedUsada = seed.trim() || novaSeed();
        setSeed(seedUsada);
        setPerfil(gerarPerfilFinanceiro({ cenario, seed: seedUsada, cliente }));
    }

    const prefixo = perfil ? `perfil-financeiro-${perfil.cenario}-${perfil.seed}` : "";

    return (
        <div className="perfil-financeiro">
            <h3>Perfil financeiro (opcional)</h3>
            <p className="dica">Limite, ciclo do cartão, compras dos últimos 90 dias e fatura calculada a partir delas. Tudo sintético. Cada cliente gerado recebe uma seed nova; para reproduzir um caso, digite a seed dele. A mesma seed, no mesmo cenário e no mesmo dia, gera o mesmo perfil.</p>
            <form className="opcoes" onSubmit={aoGerar}>
                <p>
                    <label htmlFor="cenario-financeiro">Cenário</label>
                    <select id="cenario-financeiro" value={cenario} onChange={(e) => setCenario(e.target.value)}>
                        {Object.entries(CENARIOS).map(([valor, c]) => <option key={valor} value={valor}>{c.nome}</option>)}
                    </select>
                </p>
                <p>
                    <label htmlFor="seed-financeiro">Seed</label>
                    <input type="text" id="seed-financeiro" maxLength="40" value={seed} onChange={(e) => setSeed(e.target.value)} />
                </p>
                <p className="caixa">
                    <button type="submit" className="botao">Gerar perfil</button>
                </p>
            </form>
            <p className="dica">{CENARIOS[cenario].descricao}</p>

            {perfil && (
                <div aria-live="polite">
                    <dl className="dados-cliente">
                        <dt>Cenário</dt><dd>{perfil.cenarioNome} (seed <code>{perfil.seed}</code>)</dd>
                        <dt>Conta aberta em</dt><dd>{dataBR(perfil.conta.abertura)}</dd>
                        <dt>Saldo em conta</dt><dd>{moeda.format(perfil.conta.saldo)}</dd>
                        <dt>Limite</dt><dd>{moeda.format(perfil.cartao.limite)}</dd>
                        <dt>Usado</dt><dd>{moeda.format(perfil.cartao.limiteUsado)}</dd>
                        <dt>Disponível</dt><dd className={perfil.cartao.limiteDisponivel < 0 ? "negativo" : undefined}>{moeda.format(perfil.cartao.limiteDisponivel)}</dd>
                        <dt>Fatura atual</dt>
                        <dd>
                            {moeda.format(perfil.faturaAtual.total)} (compras do ciclo {moeda.format(perfil.faturaAtual.comprasDoCiclo)} + parcelas anteriores {moeda.format(perfil.faturaAtual.parcelasAnteriores)})
                        </dd>
                        <dt>Fechamento</dt><dd>{dataBR(perfil.faturaAtual.fechamento)}</dd>
                        <dt>Vencimento</dt><dd>{dataBR(perfil.faturaAtual.vencimento)}</dd>
                        {perfil.atraso && (
                            <>
                                <dt>Em atraso</dt>
                                <dd className="negativo">{moeda.format(perfil.atraso.valor)}, venceu em {dataBR(perfil.atraso.vencimento)} ({perfil.atraso.diasAtraso} {perfil.atraso.diasAtraso === 1 ? "dia" : "dias"})</dd>
                            </>
                        )}
                    </dl>

                    {perfil.compras.length === 0 ? (
                        <p className="dica">Cliente sem histórico de compras.</p>
                    ) : (
                        <div className="rolagem-tabela">
                            <table className="tabela-validacao">
                                <caption>Compras dos últimos 90 dias</caption>
                                <thead>
                                    <tr><th>Data</th><th>Descrição</th><th>Valor</th><th>Parcelas</th><th>1ª fatura</th></tr>
                                </thead>
                                <tbody>
                                    {perfil.compras.map((c) => (
                                        <tr key={c.id}>
                                            <td>{dataBR(c.data)}</td>
                                            <td>{c.descricao}</td>
                                            <td>{moeda.format(c.valor)}</td>
                                            <td>{c.parcelas === 1 ? "à vista" : `${c.parcelas}x ${moeda.format(c.valorParcela)}`}</td>
                                            <td>{dataBR(c.faturaInicial)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="acoes">
                        <button type="button" className="botao-secundario" onClick={() => onCopiar(perfilParaJson(perfil))}>Copiar como JSON</button>
                        <button type="button" className="botao-secundario"
                            onClick={() => baixarArquivo(nomeArquivo("json", prefixo), perfilParaJson(perfil), "application/json")}>Baixar .json</button>
                        <button type="button" className="botao-secundario" disabled={perfil.compras.length === 0}
                            onClick={() => baixarArquivo(nomeArquivo("csv", prefixo), "﻿" + perfilParaCsv(perfil), "text/csv;charset=utf-8")}>Baixar .csv (compras)</button>
                    </div>
                </div>
            )}
        </div>
    );
}
