import { useState } from "react";
import { REGIOES_CPF, NOMES_TIPO, gerar, formatar } from "../../logica/documentos.js";
import { exportarTxt, exportarCsv, exportarJson } from "../../utils/navegador.js";
import Cartao from "../comuns/Cartao.jsx";
import ListaResultados from "./ListaResultados.jsx";

const TIPOS = Object.entries(NOMES_TIPO).map(([valor, rotulo]) => ({ valor, rotulo }));

function limitarQuantidade(texto) {
    const n = parseInt(texto, 10);
    if (isNaN(n) || n < 1) return 1;
    return Math.min(n, 100);
}

/* Formulário controlado: os campos mostram o que está nas preferências (props)
   e avisam o pai a cada mudança. Nada de document.getElementById. */
export default function Gerador({ preferencias, onAlterar, onGerados, onCopiar }) {
    const { tipo, quantidade, regiao, mascara } = preferencias;
    const [resultado, setResultado] = useState({ tipo: "cpf", itens: [] });

    function aoGerar(evento) {
        evento.preventDefault(); // não recarrega a página
        const total = limitarQuantidade(quantidade);
        onAlterar("quantidade", String(total));

        const itens = [];
        for (let i = 0; i < total; i++) {
            const bruto = gerar(tipo, { regiao });
            itens.push({ tipo: NOMES_TIPO[tipo], valor: formatar(tipo, bruto, mascara) });
        }
        setResultado({ tipo, itens });
        onGerados(itens);
    }

    const valores = resultado.itens.map((i) => i.valor);

    return (
        <Cartao id="ferramenta" titulo="Gerar documentos">
            <form onSubmit={aoGerar}>
                <fieldset className="tipos">
                    <legend>Tipo de dado</legend>
                    {TIPOS.map((t) => (
                        <label key={t.valor}>
                            <input type="radio" name="tipo" value={t.valor} checked={tipo === t.valor}
                                onChange={() => onAlterar("tipo", t.valor)} /> {t.rotulo}
                        </label>
                    ))}
                </fieldset>
                <div className="opcoes">
                    <p>
                        <label htmlFor="quantidade">Quantidade</label>
                        <input type="number" id="quantidade" min="1" max="100" required value={quantidade}
                            onChange={(e) => onAlterar("quantidade", e.target.value)} />
                    </p>
                    {/* Antes: el.opcaoUf.hidden = tipo !== "cpf". Agora: renderização condicional. */}
                    {tipo === "cpf" && (
                        <p>
                            <label htmlFor="uf">Região do CPF</label>
                            <select id="uf" value={regiao} onChange={(e) => onAlterar("regiao", e.target.value)}>
                                <option value="">Qualquer</option>
                                {REGIOES_CPF.map((r) => <option key={r.digito} value={r.digito}>{r.ufs}</option>)}
                            </select>
                        </p>
                    )}
                    <p className="caixa">
                        <label>
                            <input type="checkbox" checked={mascara} disabled={tipo === "ean13"}
                                onChange={(e) => onAlterar("mascara", e.target.checked)} /> Com pontuação
                        </label>
                    </p>
                </div>
                <button type="submit" className="botao">Gerar</button>
            </form>

            <div className="resultado" aria-live="polite">
                <ListaResultados tipo={resultado.tipo} valores={valores} onCopiar={onCopiar} />
            </div>

            {valores.length > 0 && (
                <div className="acoes">
                    <button type="button" className="botao-secundario" onClick={() => onCopiar(valores.join("\n"))}>Copiar todos</button>
                    <button type="button" className="botao-secundario" onClick={() => exportarTxt(resultado.itens)}>Baixar .txt</button>
                    <button type="button" className="botao-secundario" onClick={() => exportarCsv(resultado.itens)}>Baixar .csv</button>
                    <button type="button" className="botao-secundario" onClick={() => exportarJson(resultado.itens)}>Baixar .json</button>
                </div>
            )}
        </Cartao>
    );
}
