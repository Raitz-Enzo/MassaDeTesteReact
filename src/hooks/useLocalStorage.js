import { useEffect, useState } from "react";
import { lerJson, gravarJson } from "../utils/armazenamento.js";

/* useState que se lembra do valor entre visitas.
   - Leitura só na primeira renderização (inicialização preguiçosa do useState).
   - useEffect grava sempre que o valor muda.
   - Outro useEffect escuta o evento "storage" para sincronizar abas abertas. */
export default function useLocalStorage(chave, padrao) {
    const [valor, setValor] = useState(() => lerJson(chave, padrao));

    useEffect(() => {
        gravarJson(chave, valor);
    }, [chave, valor]);

    useEffect(() => {
        function aoMudarEmOutraAba(evento) {
            if (evento.key === chave) setValor(lerJson(chave, padrao));
        }
        window.addEventListener("storage", aoMudarEmOutraAba);
        return () => window.removeEventListener("storage", aoMudarEmOutraAba);
        // padrao é um literal recriado a cada render; a chave basta como dependência
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chave]);

    return [valor, setValor];
}
