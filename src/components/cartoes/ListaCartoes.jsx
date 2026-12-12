import BotaoCopiar from "../comuns/BotaoCopiar.jsx";

// Cada cartão aparece como uma "frente de cartão" com os dados copiáveis ao lado.
export default function ListaCartoes({ cartoes, onCopiar, paraTexto }) {
    if (cartoes.length === 0) return null;
    return (
        <ul className="lista-cartoes">
            {cartoes.map((c, i) => (
                <li key={i + c.numero}>
                    <div className={"frente-cartao bandeira-" + c.bandeira} aria-hidden="true">
                        <span className="frente-topo">
                            <span>{c.tipo}</span>
                            <strong>{c.nomeBandeira}</strong>
                        </span>
                        <span className="frente-numero">{c.numeroExibido}</span>
                        <span className="frente-rodape">
                            <span>{c.titular}</span>
                            <span>{c.validade}</span>
                        </span>
                    </div>
                    <dl className="dados-cliente dados-cartao">
                        <dt>Número</dt>
                        <dd><code>{c.numeroExibido}</code><BotaoCopiar texto={c.numeroExibido} onCopiar={onCopiar} /></dd>
                        <dt>Titular</dt>
                        <dd><code>{c.titular}</code><BotaoCopiar texto={c.titular} onCopiar={onCopiar} /></dd>
                        <dt>Validade</dt>
                        <dd><code>{c.validade}</code><BotaoCopiar texto={c.validade} onCopiar={onCopiar} /></dd>
                        <dt>CVV</dt>
                        <dd><code>{c.cvv}</code><BotaoCopiar texto={c.cvv} onCopiar={onCopiar} /></dd>
                    </dl>
                    <button type="button" className="botao-secundario pequeno copiar-cartao"
                        onClick={() => onCopiar(paraTexto(c))}>Copiar cartão completo</button>
                </li>
            ))}
        </ul>
    );
}
