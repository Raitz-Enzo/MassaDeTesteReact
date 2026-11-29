import { barrasEan13 } from "../../logica/documentos.js";

// No Projeto 2 o SVG era montado com createElementNS; aqui é JSX declarativo.
export default function CodigoBarras({ codigo }) {
    const bits = barrasEan13(codigo);
    const largura = bits.length + 18;
    return (
        <svg viewBox={`0 0 ${largura} 64`} className="codigo-barras" role="img" aria-label={"Código de barras " + codigo}>
            <rect width="100%" height="100%" fill="#ffffff" />
            {bits.split("").map((bit, i) => {
                if (bit !== "1") return null;
                const guarda = i < 3 || (i >= 45 && i < 50) || i >= 92;
                return <rect key={i} x={9 + i} y={4} width={1} height={guarda ? 50 : 46} fill="#000000" />;
            })}
            <text x={largura / 2} y={61} textAnchor="middle" fontSize="7" fontFamily="monospace" letterSpacing="1.5">
                {codigo}
            </text>
        </svg>
    );
}
