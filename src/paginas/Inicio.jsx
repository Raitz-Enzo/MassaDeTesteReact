import { Link } from "react-router";
import useTitulo from "../hooks/useTitulo.js";
import Topo from "../components/layout/Topo.jsx";
import Gerador from "../components/gerador/Gerador.jsx";
import GeradorCartoes from "../components/cartoes/GeradorCartoes.jsx";
import Anuncio from "../components/Anuncio.jsx";
import Validador from "../components/validador/Validador.jsx";
import ClienteFicticio from "../components/cliente/ClienteFicticio.jsx";
import Historico from "../components/Historico.jsx";

const CONTATO_ANUNCIO = "mailto:enzoraitz25@gmail.com?subject=Anúncio%20no%20Massa%20de%20Teste";

export default function Inicio({ preferencias, alterarPreferencia, historico, adicionarAoHistorico, limparHistorico, copiar, avisar }) {
    useTitulo("");
    return (
        <>
            <Topo etiqueta="Ferramenta gratuita para QA e desenvolvimento" titulo={<>Gerador e validador de CPF, CNPJ, <span className="sem-quebra">EAN-13</span> e cartões</>}>
                Dados fictícios, matematicamente válidos, para preencher cadastros de teste em segundos. Tudo roda no seu navegador.
            </Topo>
            <main>
                <Gerador preferencias={preferencias} onAlterar={alterarPreferencia}
                    onGerados={adicionarAoHistorico} onCopiar={copiar} />
                <GeradorCartoes preferencias={preferencias} onAlterar={alterarPreferencia}
                    onGerados={adicionarAoHistorico} onCopiar={copiar} />
                <Anuncio contato={CONTATO_ANUNCIO} />
                <Validador onAvisar={avisar} />
                <ClienteFicticio
                    tipoCliente={preferencias.tipoCliente}
                    onAlterarTipo={(valor) => alterarPreferencia("tipoCliente", valor)}
                    onGerado={(c) => adicionarAoHistorico([{ tipo: c.tipo === "Pessoa jurídica" ? "CNPJ" : "CPF", valor: c.documento }])}
                    onCopiar={copiar}
                    onAvisar={avisar}
                />
                <Historico itens={historico} onLimpar={limparHistorico} onCopiar={copiar} />
            </main>
            <div className="conteudo">
                <section>
                    <h2>Como funciona</h2>
                    <p>CPF, CNPJ (inclusive o alfanumérico, válido a partir de julho de 2026), EAN-13 e números de cartão têm dígitos verificadores calculados por regras públicas. Veja os cálculos passo a passo e as perguntas frequentes na página <Link to="/como-funciona">Como funciona</Link>.</p>
                    <p className="aviso"><strong>Uso responsável:</strong> esta ferramenta serve para testes de software, homologação e ensino. Usar dados gerados para enganar pessoas, empresas ou órgãos públicos é crime.</p>
                </section>
            </div>
        </>
    );
}
