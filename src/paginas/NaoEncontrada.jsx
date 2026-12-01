import { Link } from "react-router";
import useTitulo from "../hooks/useTitulo.js";
import Topo from "../components/layout/Topo.jsx";

export default function NaoEncontrada() {
    useTitulo("Página não encontrada");
    return (
        <>
            <Topo etiqueta="Erro 404" titulo="Página não encontrada">
                O endereço digitado não existe. Talvez o CPF que você procura esteja no gerador.
            </Topo>
            <div className="conteudo">
                <p><Link className="botao" to="/">Voltar ao início</Link></p>
            </div>
        </>
    );
}
