import { useState } from "react";
import { podeCompartilhar, compartilhar } from "../../utils/navegador.js";
import useCliente from "../../hooks/useCliente.js";
import Cartao from "../comuns/Cartao.jsx";
import DadosCliente from "./DadosCliente.jsx";
import PerfilFinanceiro from "./PerfilFinanceiro.jsx";

function mascaraCep(texto) {
    const digitos = texto.replace(/\D/g, "").slice(0, 8);
    return digitos.length > 5 ? digitos.slice(0, 5) + "-" + digitos.slice(5) : digitos;
}

export default function ClienteFicticio({ tipoCliente, onAlterarTipo, onGerado, onCopiar, onAvisar }) {
    const [cep, setCep] = useState("");
    // Conta as gerações: muda a key do perfil financeiro e dá uma seed nova a cada cliente.
    const [geracao, setGeracao] = useState(0);
    // O fetch fica fora do componente: services/ + hooks/useCliente.
    const { resultado, carregando, erro, gerar } = useCliente();

    async function aoGerar(evento) {
        evento.preventDefault();
        const cepLimpo = cep.replace(/\D/g, "");
        if (cepLimpo !== "" && cepLimpo.length !== 8) {
            onAvisar("O CEP precisa ter 8 dígitos");
            return;
        }
        const novo = await gerar(cepLimpo, tipoCliente);
        if (novo) {
            setGeracao((n) => n + 1);
            onGerado(novo.cliente);
        }
    }

    const cliente = resultado?.cliente;
    return (
        <Cartao
            id="cliente"
            titulo="Cliente fictício completo"
            dica="Nome, e-mail, telefone e data de nascimento vêm da API Random User; o endereço vem de um CEP real consultado na ViaCEP. As duas consultas rodam ao mesmo tempo."
        >
            <form className="opcoes" onSubmit={aoGerar}>
                <p>
                    <label htmlFor="cep">CEP (opcional)</label>
                    <input type="text" id="cep" inputMode="numeric" placeholder="85660-000" maxLength="9" autoComplete="postal-code"
                        value={cep} onChange={(e) => setCep(mascaraCep(e.target.value))} />
                </p>
                <p>
                    <label htmlFor="tipo-cliente">Tipo de cliente</label>
                    <select id="tipo-cliente" value={tipoCliente} onChange={(e) => onAlterarTipo(e.target.value)}>
                        <option value="pf">Pessoa física (CPF)</option>
                        <option value="pj">Pessoa jurídica (CNPJ)</option>
                    </select>
                </p>
                <p className="caixa">
                    <button type="submit" className="botao" disabled={carregando}>
                        {carregando ? "Buscando..." : "Gerar cliente"}
                    </button>
                </p>
            </form>
            <div aria-live="polite" aria-busy={carregando}>
                {erro && <p className="alerta">Não foi possível gerar o cliente: {erro}.</p>}
                <DadosCliente cliente={cliente} avisos={resultado?.avisos} onCopiar={onCopiar} />
            </div>
            {cliente && (
                <div className="acoes">
                    <button type="button" className="botao-secundario" onClick={() => onCopiar(JSON.stringify(cliente, null, 2))}>Copiar como JSON</button>
                    {podeCompartilhar && (
                        <button type="button" className="botao-secundario"
                            onClick={() => compartilhar("Cliente fictício para teste", JSON.stringify(cliente, null, 2))}>Compartilhar</button>
                    )}
                </div>
            )}
            {cliente && <PerfilFinanceiro key={geracao} cliente={cliente} onCopiar={onCopiar} />}
        </Cartao>
    );
}
