import { useCallback, useEffect, useRef, useState } from "react";
import { gerarCliente } from "../services/index.js";

/* Liga o serviço ao componente: guarda resultado, carregando e erro,
   e cancela a requisição anterior (ou a pendente, se o componente sair da tela). */
export default function useCliente() {
    const [resultado, setResultado] = useState(null); // { cliente, avisos }
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState(null);
    const controle = useRef(null);

    useEffect(() => () => controle.current?.abort(), []);

    const gerar = useCallback(async (cep, tipoCliente) => {
        controle.current?.abort();
        const atual = new AbortController();
        controle.current = atual;

        setCarregando(true);
        setErro(null);
        try {
            const novo = await gerarCliente(cep, tipoCliente, atual.signal);
            setResultado(novo);
            return novo;
        } catch (e) {
            if (e.name !== "AbortError") setErro(e.message);
            return null;
        } finally {
            if (controle.current === atual) setCarregando(false);
        }
    }, []);

    return { resultado, carregando, erro, gerar };
}
