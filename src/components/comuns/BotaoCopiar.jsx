// Usado na lista de resultados, no histórico e nos dados do cliente.
export default function BotaoCopiar({ texto, onCopiar }) {
    return (
        <button type="button" className="copiar" aria-label={"Copiar " + texto} onClick={() => onCopiar?.(texto)}>
            Copiar
        </button>
    );
}
