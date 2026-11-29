import { useEffect, useState } from "react";

const CONSULTA_ESCURO = "(prefers-color-scheme: dark)";

/* Tema claro/escuro: segue o sistema até o usuário escolher.
   temaEscolhido: "" (seguir o sistema), "claro" ou "escuro". */
export default function useTema(temaEscolhido, setTemaEscolhido) {
    const [sistemaEscuro, setSistemaEscuro] = useState(() => window.matchMedia(CONSULTA_ESCURO).matches);

    // Aplica a escolha no <html data-tema>, que é o que o CSS lê.
    useEffect(() => {
        const raiz = document.documentElement;
        if (temaEscolhido) raiz.dataset.tema = temaEscolhido;
        else delete raiz.dataset.tema;
    }, [temaEscolhido]);

    // Acompanha a troca de tema do sistema enquanto a página está aberta.
    useEffect(() => {
        const consulta = window.matchMedia(CONSULTA_ESCURO);
        const aoMudar = (e) => setSistemaEscuro(e.matches);
        consulta.addEventListener("change", aoMudar);
        return () => consulta.removeEventListener("change", aoMudar);
    }, []);

    const tema = temaEscolhido || (sistemaEscuro ? "escuro" : "claro");
    const alternar = () => setTemaEscolhido(tema === "escuro" ? "claro" : "escuro");
    return [tema, alternar];
}
