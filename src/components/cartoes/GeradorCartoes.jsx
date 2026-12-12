import { useState } from "react";
import { BANDEIRAS, TIPOS_CARTAO, gerarCartao, formatarNumeroCartao, tipoPermitido } from "../../logica/cartoes.js";
import { exportarTabela } from "../../utils/navegador.js";
import Cartao from "../comuns/Cartao.jsx";
import ListaCartoes from "./ListaCartoes.jsx";

const OPCOES_BANDEIRA = [{ valor: "qualquer", rotulo: "Qualquer" },
    ...Object.entries(BANDEIRAS).map(([valor, b]) => ({ valor, rotulo: b.nome }))];

const COLUNAS = [
    ["bandeira", "Bandeira"],
    ["tipo", "Tipo"],
    ["numero", "Número"],
    ["titular", "Titular"],
    ["validade", "Validade"],
    ["cvv", "CVV"]
];

function limitarQuantidade(texto) {
    const n = parseInt(texto, 10);
    if (isNaN(n) || n < 1) return 1;
    return Math.min(n, 50);
}

// Linha "achatada" usada no copiar e nas exportações.
function paraLinha(c) {
    return { bandeira: c.nomeBandeira, tipo: c.tipo, numero: c.numeroExibido, titular: c.titular, validade: c.validade, cvv: c.cvv };
}

function paraTexto(c) {
    return `${c.nomeBandeira} (${c.tipo})\nNúmero: ${c.numeroExibido}\nTitular: ${c.titular}\nValidade: ${c.validade}\nCVV: ${c.cvv}`;
}

/* Mesmo padrão do gerador de documentos: formulário controlado pelas
   preferências (salvas no localStorage) e resultado em estado local. */
export default function GeradorCartoes({ preferencias, onAlterar, onGerados, onCopiar }) {
    const { cartaoBandeira: bandeira, cartaoTipo, cartaoQuantidade: quantidade, cartaoEspacos: espacos, cartaoVencido: vencido } = preferencias;
    const [cartoes, setCartoes] = useState([]);

    const semDebito = bandeira !== "qualquer" && !BANDEIRAS[bandeira]?.debito;
    const tipo = bandeira === "qualquer" ? cartaoTipo : tipoPermitido(bandeira, cartaoTipo);

    function aoGerar(evento) {
        evento.preventDefault();
        const total = limitarQuantidade(quantidade);
        onAlterar("cartaoQuantidade", String(total));

        const novos = [];
        for (let i = 0; i < total; i++) {
            const c = gerarCartao({ bandeira, tipo, vencido });
            novos.push({ ...c, numeroExibido: formatarNumeroCartao(c.numero, c.bandeira, espacos) });
        }
        setCartoes(novos);
        onGerados(novos.map((c) => ({ tipo: "Cartão " + c.nomeBandeira, valor: c.numeroExibido })));
    }

    const linhas = cartoes.map(paraLinha);

    return (
        <Cartao id="cartoes" titulo="Cartões de crédito e débito"
            dica="Números fictícios que passam no algoritmo de Luhn e seguem o prefixo de cada bandeira. Não são cartões reais e não funcionam em compras.">
            <form onSubmit={aoGerar}>
                <fieldset className="tipos">
                    <legend>Tipo</legend>
                    {Object.entries(TIPOS_CARTAO).map(([valor, rotulo]) => (
                        <label key={valor}>
                            <input type="radio" name="tipo-cartao" value={valor} checked={tipo === valor}
                                disabled={valor === "debito" && semDebito}
                                onChange={() => onAlterar("cartaoTipo", valor)} /> {rotulo}
                        </label>
                    ))}
                </fieldset>
                <div className="opcoes">
                    <p>
                        <label htmlFor="bandeira">Bandeira</label>
                        <select id="bandeira" value={bandeira} onChange={(e) => onAlterar("cartaoBandeira", e.target.value)}>
                            {OPCOES_BANDEIRA.map((b) => <option key={b.valor} value={b.valor}>{b.rotulo}</option>)}
                        </select>
                    </p>
                    <p>
                        <label htmlFor="quantidade-cartoes">Quantidade</label>
                        <input type="number" id="quantidade-cartoes" min="1" max="50" required value={quantidade}
                            onChange={(e) => onAlterar("cartaoQuantidade", e.target.value)} />
                    </p>
                    <p className="caixa">
                        <label>
                            <input type="checkbox" checked={espacos}
                                onChange={(e) => onAlterar("cartaoEspacos", e.target.checked)} /> Com espaços
                        </label>
                    </p>
                    <p className="caixa">
                        <label>
                            <input type="checkbox" checked={vencido}
                                onChange={(e) => onAlterar("cartaoVencido", e.target.checked)} /> Validade vencida
                        </label>
                    </p>
                </div>
                {semDebito && tipo !== cartaoTipo && (
                    <p className="dica">{BANDEIRAS[bandeira].nome} não tem cartão de débito no Brasil, então os cartões saem como crédito.</p>
                )}
                <button type="submit" className="botao">Gerar cartões</button>
            </form>

            <div className="resultado" aria-live="polite">
                <ListaCartoes cartoes={cartoes} onCopiar={onCopiar} paraTexto={paraTexto} />
            </div>

            {cartoes.length > 0 && (
                <div className="acoes">
                    <button type="button" className="botao-secundario" onClick={() => onCopiar(cartoes.map(paraTexto).join("\n\n"))}>Copiar todos</button>
                    <button type="button" className="botao-secundario" onClick={() => exportarTabela("txt", "cartoes", COLUNAS, linhas)}>Baixar .txt</button>
                    <button type="button" className="botao-secundario" onClick={() => exportarTabela("csv", "cartoes", COLUNAS, linhas)}>Baixar .csv</button>
                    <button type="button" className="botao-secundario" onClick={() => exportarTabela("json", "cartoes", COLUNAS, linhas)}>Baixar .json</button>
                </div>
            )}
        </Cartao>
    );
}
