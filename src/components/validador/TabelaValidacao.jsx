// Recebe a lista já validada ({ valor, tipo, valido, motivo }) e só desenha.
export default function TabelaValidacao({ resultados }) {
    if (resultados === null) return null;
    if (resultados.length === 0) return <p className="dica">Digite ao menos um valor.</p>;

    const validos = resultados.filter((r) => r.valido).length;
    return (
        <>
            <p className="resumo">
                {validos} de {resultados.length} {resultados.length === 1 ? "valor válido." : "valores válidos."}
            </p>
            <table className="tabela-validacao">
                <thead>
                    <tr><th>Valor</th><th>Tipo</th><th>Resultado</th></tr>
                </thead>
                <tbody>
                    {resultados.map((r, i) => (
                        <tr key={i} className={r.valido ? "valido" : "invalido"}>
                            <td><code>{r.valor}</code></td>
                            <td>{r.tipo}</td>
                            <td>{(r.valido ? "Válido: " : "Inválido: ") + r.motivo}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
