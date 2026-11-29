// Moldura reutilizada por todas as ferramentas: título, dica opcional,
// botão opcional no cabeçalho (como o "Limpar" do histórico) e o conteúdo.
export default function Cartao({ id, titulo, dica, acao, children }) {
    const idTitulo = "titulo-" + id;
    return (
        <section id={id} className="cartao" aria-labelledby={idTitulo}>
            {acao ? (
                <div className="cabecalho-cartao">
                    <h2 id={idTitulo}>{titulo}</h2>
                    {acao}
                </div>
            ) : (
                <h2 id={idTitulo}>{titulo}</h2>
            )}
            {dica && <p className="dica">{dica}</p>}
            {children}
        </section>
    );
}
