import { useEffect } from "react";

const SUFIXO = "Massa de Teste";

// Cada página define o título da aba ao aparecer na tela.
export default function useTitulo(titulo) {
    useEffect(() => {
        document.title = titulo ? `${titulo} | ${SUFIXO}` : `${SUFIXO} | Gerador e validador de CPF, CNPJ, EAN-13 e cartões`;
    }, [titulo]);
}
