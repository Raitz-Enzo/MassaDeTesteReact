import BotaoCopiar from "../comuns/BotaoCopiar.jsx";
import CodigoBarras from "../comuns/CodigoBarras.jsx";

export default function ListaResultados({ tipo, valores, onCopiar }) {
    if (valores.length === 0) return null;
    return (
        <ul className="lista-resultados">
            {valores.map((valor, i) => (
                <li key={i + valor}>
                    <code>{valor}</code>
                    <BotaoCopiar texto={valor} onCopiar={onCopiar} />
                    {tipo === "ean13" && (
                        <>
                            <span className="quebra"></span>
                            <CodigoBarras codigo={valor} />
                        </>
                    )}
                </li>
            ))}
        </ul>
    );
}
