export default function Topo({ etiqueta, titulo, children }) {
    return (
        <div className="topo">
            {etiqueta && <p className="etiqueta">{etiqueta}</p>}
            <h1>{titulo}</h1>
            {children && <p className="apresentacao">{children}</p>}
        </div>
    );
}
