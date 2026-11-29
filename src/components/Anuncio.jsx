// Espaço publicitário: logo depois do gerador no celular, coluna lateral no desktop.
export default function Anuncio({ largura = 300, altura = 250, contato }) {
    return (
        <aside className="anuncio" aria-label="Publicidade">
            <p className="anuncio-rotulo">Publicidade</p>
            <div className="anuncio-espaco">
                <p>Espaço para anúncio<br /><strong>{largura} x {altura}</strong></p>
                {contato && (
                    <p className="anuncio-contato">Anuncie para quem testa software: <a href={contato}>fale comigo</a></p>
                )}
            </div>
        </aside>
    );
}
