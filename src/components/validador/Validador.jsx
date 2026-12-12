import { useState } from "react";
import { NOMES_TIPO, validarQualquer } from "../../logica/documentos.js";
import { validarCartao } from "../../logica/cartoes.js";
import Cartao from "../comuns/Cartao.jsx";
import TabelaValidacao from "./TabelaValidacao.jsx";

// Cabeçalho e coluna "tipo" do próprio CSV exportado são ignorados na importação.
const ROTULOS = ["tipo", "valor", "ean", ...Object.values(NOMES_TIPO)].map((r) => r.toLowerCase());

// CPF, CNPJ e EAN-13 têm 11, 14 e 13 caracteres; 15, 16 e 19 dígitos são tratados como cartão.
const TAMANHOS_CARTAO = [15, 16, 19];

function validarValor(valor) {
    const digitos = valor.replace(/\D/g, "");
    if (!/[A-Za-z]/.test(valor) && TAMANHOS_CARTAO.includes(digitos.length)) {
        return { tipo: "Cartão", ...validarCartao(digitos) };
    }
    return validarQualquer(valor);
}

function validarLinhas(linhas) {
    return linhas
        .map((l) => l.trim())
        .filter((l) => l !== "")
        .map((valor) => ({ valor, ...validarValor(valor) }));
}

export default function Validador({ onAvisar }) {
    const [texto, setTexto] = useState("");
    const [resultados, setResultados] = useState(null);

    function aoValidar(evento) {
        evento.preventDefault();
        setResultados(validarLinhas(texto.split(/\r?\n/)));
    }

    async function aoImportar(evento) {
        const campo = evento.target;
        const arquivo = campo.files[0];
        if (!arquivo) return;
        if (arquivo.size > 1024 * 1024) {
            onAvisar("Arquivo maior que 1 MB");
            return;
        }
        const conteudo = await arquivo.text(); // File API
        const linhas = conteudo.split(/[\r\n;,]+/)
            .map((v) => v.trim()) // trim também remove o BOM do Excel
            .filter((v) => v !== "" && !ROTULOS.includes(v.toLowerCase()));
        setTexto(linhas.join("\n"));
        setResultados(validarLinhas(linhas));
        campo.value = "";
    }

    return (
        <Cartao
            id="validar"
            titulo="Validar"
            dica="Cole um ou mais valores, um por linha. O tipo é detectado pelo tamanho: 11 dígitos é CPF, 14 caracteres é CNPJ e 13 dígitos é EAN-13 e 15, 16 ou 19 dígitos é cartão."
        >
            <form onSubmit={aoValidar}>
                <label htmlFor="entrada-validar" className="so-leitor">Valores para validar</label>
                <textarea id="entrada-validar" rows="4" value={texto} onChange={(e) => setTexto(e.target.value)}
                    placeholder={"123.456.789-09\n12.ABC.345/01DE-35\n7891234567895\n4111 1111 1111 1111"}></textarea>
                <p className="linha-botoes">
                    <button type="submit" className="botao">Validar</button>
                    <label className="botao-secundario arquivo">
                        Importar arquivo .txt ou .csv
                        <input type="file" accept=".txt,.csv,text/plain,text/csv" onChange={aoImportar} />
                    </label>
                </p>
            </form>
            <div aria-live="polite">
                <TabelaValidacao resultados={resultados} />
            </div>
        </Cartao>
    );
}
