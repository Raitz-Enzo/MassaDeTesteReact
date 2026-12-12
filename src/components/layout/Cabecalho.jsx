import { Link, NavLink } from "react-router";

const BASE = import.meta.env.BASE_URL;

// Âncoras da página inicial e uma rota própria para "Como funciona".
const LINKS = [
    { para: { pathname: "/", hash: "#ferramenta" }, texto: "Gerar" },
    { para: { pathname: "/", hash: "#cartoes" }, texto: "Cartões" },
    { para: { pathname: "/", hash: "#validar" }, texto: "Validar" },
    { para: { pathname: "/", hash: "#cliente" }, texto: "Cliente fictício" },
    { para: "/como-funciona", texto: "Como funciona", rota: true }
];

export default function Cabecalho({ tema = "claro", onAlternarTema }) {
    const escuro = tema === "escuro";
    return (
        <header>
            <Link className="marca" to="/">
                <img src={BASE + "imagens/icone.svg"} alt="" width="36" height="36" />
                <span>Massa de Teste</span>
            </Link>
            <nav aria-label="Navegação principal">
                <ul>
                    {LINKS.map((link) => (
                        <li key={link.texto}>
                            {link.rota
                                ? <NavLink to={link.para}>{link.texto}</NavLink>
                                : <Link to={link.para}>{link.texto}</Link>}
                        </li>
                    ))}
                </ul>
            </nav>
            <button
                type="button"
                className="alternar-tema"
                aria-pressed={escuro}
                title={escuro ? "Mudar para o tema claro" : "Mudar para o tema escuro"}
                onClick={onAlternarTema}
            >
                {escuro ? "Claro" : "Escuro"}
            </button>
        </header>
    );
}
