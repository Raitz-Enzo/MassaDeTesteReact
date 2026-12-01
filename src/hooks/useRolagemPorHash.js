import { useEffect } from "react";
import { useLocation } from "react-router";

/* Com o React Router a troca de página não recarrega o navegador,
   então os links com âncora (/#validar) precisam rolar até a seção por conta própria. */
export default function useRolagemPorHash() {
    const { pathname, hash } = useLocation();
    useEffect(() => {
        if (hash) {
            const alvo = document.getElementById(hash.slice(1));
            if (alvo) {
                alvo.scrollIntoView();
                return;
            }
        }
        window.scrollTo(0, 0);
    }, [pathname, hash]);
}
