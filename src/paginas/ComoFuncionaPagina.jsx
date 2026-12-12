import { Link } from "react-router";
import useTitulo from "../hooks/useTitulo.js";
import Topo from "../components/layout/Topo.jsx";
import ComoFunciona from "../components/ComoFunciona.jsx";

export default function ComoFuncionaPagina() {
    useTitulo("Como funciona");
    return (
        <>
            <Topo etiqueta="Entenda os cálculos" titulo="Como os documentos são validados">
                As regras de CPF, CNPJ, EAN-13 e cartões usadas pela ferramenta, e respostas para as dúvidas mais comuns.
            </Topo>
            <div className="conteudo">
                <ComoFunciona />
                <p><Link className="botao" to={{ pathname: "/", hash: "#ferramenta" }}>Gerar documentos agora</Link></p>
            </div>
        </>
    );
}
