import Cartao from "./comuns/Cartao.jsx";
import BotaoCopiar from "./comuns/BotaoCopiar.jsx";

function formatarData(iso) {
    return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export default function Historico({ itens, onLimpar, onCopiar }) {
    const botaoLimpar = (
        <button type="button" className="botao-secundario pequeno" onClick={onLimpar}>Limpar</button>
    );
    return (
        <Cartao id="historico" titulo="Histórico" acao={botaoLimpar}
            dica="Os últimos 30 valores gerados ficam salvos só neste navegador.">
            <ol className="historico">
                {itens.length === 0 && <li className="vazio">Nada gerado ainda.</li>}
                {itens.map((item, i) => (
                    <li key={item.data + i}>
                        <span className="tipo">{item.tipo}</span>
                        <code>{item.valor}</code>
                        <time dateTime={item.data}>{formatarData(item.data)}</time>
                        <BotaoCopiar texto={item.valor} onCopiar={onCopiar} />
                    </li>
                ))}
            </ol>
        </Cartao>
    );
}
