import { Fragment } from "react";
import BotaoCopiar from "../comuns/BotaoCopiar.jsx";

// Transforma o objeto cliente em pares [rótulo, valor] na ordem em que aparecem na tela.
function linhasDoCliente(c) {
    const pj = c.tipo === "Pessoa jurídica";
    const linhas = [
        [pj ? "Razão social" : "Nome", c.nome],
        [pj ? "CNPJ" : "CPF", c.documento],
        ["E-mail", c.email],
        ["Telefone", c.telefone]
    ];
    if (c.nascimento) linhas.push(["Nascimento", c.nascimento.split("-").reverse().join("/")]);
    if (c.responsavel) linhas.push(["Responsável", c.responsavel]);
    if (c.endereco) {
        const e = c.endereco;
        linhas.push(["Endereço", `${e.logradouro}, ${e.numero} - ${e.bairro}`]);
        linhas.push(["Cidade", `${e.cidade} - ${e.uf}`]);
        linhas.push(["CEP", e.cep]);
    }
    return linhas;
}

export default function DadosCliente({ cliente, avisos = [], onCopiar }) {
    if (!cliente) return null;
    return (
        <>
            {avisos.map((aviso) => <p key={aviso} className="alerta">{aviso}</p>)}
            <dl className="dados-cliente">
                {linhasDoCliente(cliente).map(([rotulo, valor]) => (
                    <Fragment key={rotulo}>
                        <dt>{rotulo}</dt>
                        <dd><code>{valor}</code><BotaoCopiar texto={valor} onCopiar={onCopiar} /></dd>
                    </Fragment>
                ))}
            </dl>
        </>
    );
}
