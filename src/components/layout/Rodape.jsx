import { Link } from "react-router";

export default function Rodape() {
    return (
        <footer>
            <p>Massa de Teste, desenvolvido por <a href="https://raitz-enzo.github.io/SitePessoal/" target="_blank" rel="noopener">Enzo Raitz</a> na disciplina Programação para Web 1 (UTFPR).</p>
            <p>
                <a href="https://github.com/Raitz-Enzo/MassaDeTesteReact" target="_blank" rel="noopener noreferrer">Código no GitHub</a>
                {" "}&middot;{" "}
                <a href="https://raitz-enzo.github.io/MassaDeTeste/" target="_blank" rel="noopener">Versão em JavaScript puro</a>
                {" "}&middot;{" "}
                <Link to={{ pathname: "/", hash: "#ferramenta" }}>Voltar à ferramenta</Link>
            </p>
        </footer>
    );
}
