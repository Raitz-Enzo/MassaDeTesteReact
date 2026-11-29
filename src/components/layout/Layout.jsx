import { Link, Outlet } from "react-router";
import useRolagemPorHash from "../../hooks/useRolagemPorHash.js";
import Cabecalho from "./Cabecalho.jsx";
import Rodape from "./Rodape.jsx";
import AvisoRapido from "../comuns/AvisoRapido.jsx";

// Moldura comum a todas as rotas; o conteúdo da rota entra no <Outlet />.
export default function Layout({ tema, onAlternarTema, aviso }) {
    useRolagemPorHash();
    return (
        <>
            <Link className="pular" to={{ pathname: "/", hash: "#ferramenta" }}>Pular para a ferramenta</Link>
            <Cabecalho tema={tema} onAlternarTema={onAlternarTema} />
            <Outlet />
            <Rodape />
            <AvisoRapido {...aviso} />
        </>
    );
}
