/* Incremento 3: estado com useState no lugar do DOM.
   Incremento 4: efeitos com useEffect (preferências, tema e histórico no localStorage).
   Incremento 6: React Router. O estado fica aqui, acima das rotas, para o
   histórico e o tema continuarem iguais ao trocar de página. */
import { BrowserRouter, Routes, Route } from "react-router";
import { copiarTexto } from "./utils/navegador.js";
import { CHAVE_PREFERENCIAS, CHAVE_HISTORICO } from "./utils/armazenamento.js";
import useLocalStorage from "./hooks/useLocalStorage.js";
import useTema from "./hooks/useTema.js";
import useAviso from "./hooks/useAviso.js";
import Layout from "./components/layout/Layout.jsx";
import Inicio from "./paginas/Inicio.jsx";
import ComoFuncionaPagina from "./paginas/ComoFuncionaPagina.jsx";
import NaoEncontrada from "./paginas/NaoEncontrada.jsx";

const LIMITE_HISTORICO = 30;

// Mesmo formato do Projeto 2: quem já usou a versão em JS puro mantém preferências e histórico.
const PREFERENCIAS_PADRAO = { tipo: "cpf", quantidade: "1", regiao: "", mascara: true, tipoCliente: "pf", tema: "" };

export default function App() {
    const [prefsSalvas, setPreferencias] = useLocalStorage(CHAVE_PREFERENCIAS, PREFERENCIAS_PADRAO);
    // Junta com o padrão para campos que não existiam numa versão antiga das preferências.
    const preferencias = { ...PREFERENCIAS_PADRAO, ...prefsSalvas, quantidade: String(prefsSalvas.quantidade ?? "1") };
    const [historico, setHistorico] = useLocalStorage(CHAVE_HISTORICO, []);
    const [aviso, avisar] = useAviso();

    function alterarPreferencia(campo, valor) {
        setPreferencias((atual) => ({ ...PREFERENCIAS_PADRAO, ...atual, [campo]: valor }));
    }

    const [tema, alternarTema] = useTema(preferencias.tema, (valor) => alterarPreferencia("tema", valor));

    async function copiar(texto) {
        await copiarTexto(texto);
        avisar("Copiado!");
    }

    function adicionarAoHistorico(itens) {
        const data = new Date().toISOString();
        const novos = itens.map((i) => ({ tipo: i.tipo, valor: i.valor, data })).reverse();
        setHistorico((atual) => [...novos, ...atual].slice(0, LIMITE_HISTORICO));
    }

    function limparHistorico() {
        setHistorico([]);
        avisar("Histórico apagado");
    }

    const ferramentas = { preferencias, alterarPreferencia, historico, adicionarAoHistorico, limparHistorico, copiar, avisar };

    return (
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
                <Route element={<Layout tema={tema} onAlternarTema={alternarTema} aviso={aviso} />}>
                    <Route index element={<Inicio {...ferramentas} />} />
                    <Route path="como-funciona" element={<ComoFuncionaPagina />} />
                    <Route path="*" element={<NaoEncontrada />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
