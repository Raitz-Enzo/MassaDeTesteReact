import { useEffect, useState } from "react";

const DURACAO = 2200;

/* Aviso rápido ("Copiado!"). O temporizador é um efeito com limpeza:
   se outro aviso chega antes de 2,2 s, o anterior é cancelado. */
export default function useAviso() {
    const [aviso, setAviso] = useState({ mensagem: "", visivel: false, id: 0 });

    useEffect(() => {
        if (!aviso.visivel) return;
        const t = setTimeout(() => setAviso((a) => ({ ...a, visivel: false })), DURACAO);
        return () => clearTimeout(t);
    }, [aviso.id, aviso.visivel]);

    const avisar = (mensagem) => setAviso((a) => ({ mensagem, visivel: true, id: a.id + 1 }));
    return [aviso, avisar];
}
