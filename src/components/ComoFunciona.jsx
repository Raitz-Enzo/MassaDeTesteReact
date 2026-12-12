import Pergunta from "./comuns/Pergunta.jsx";

export default function ComoFunciona() {
    return (
        <section id="como-funciona">
            <h2>Como funciona</h2>
            <h3>CPF</h3>
            <p>O CPF tem 9 dígitos base e 2 dígitos verificadores. Cada verificador é calculado multiplicando os dígitos anteriores por pesos decrescentes (10 a 2 e depois 11 a 2), somando e tirando o resto da divisão por 11: se o resto for menor que 2, o dígito é 0; senão, é 11 menos o resto. O nono dígito indica a região fiscal onde o CPF foi emitido, por isso dá para escolher a região.</p>
            <h3>CNPJ e CNPJ alfanumérico</h3>
            <p>O CNPJ tem 8 caracteres de raiz, 4 de filial (0001 é a matriz) e 2 verificadores, com pesos de 2 a 9 aplicados da direita para a esquerda. A partir de julho de 2026 a Receita Federal passou a emitir CNPJs alfanuméricos: os 12 primeiros caracteres podem ter letras, e cada caractere vale o seu código ASCII menos 48 no cálculo. Os verificadores continuam numéricos. Vale testar se o seu sistema aceita esse formato novo.</p>
            <h3>EAN-13</h3>
            <p>É o código de barras dos produtos no varejo. Os 12 primeiros dígitos são multiplicados alternadamente por 1 e 3; o verificador é o que falta para a soma chegar ao próximo múltiplo de 10. Os códigos gerados aqui começam com 789, o prefixo do Brasil, e vêm com o desenho do código de barras para testar leitores no PDV.</p>
            <h3>Cartões de crédito e débito</h3>
            <p>Os primeiros dígitos do cartão (o BIN) identificam a bandeira: Visa começa com 4, Mastercard com 51 a 55 ou 2221 a 2720, American Express com 34 ou 37 e assim por diante. O último dígito é calculado pelo algoritmo de Luhn: da direita para a esquerda, um dígito sim e outro não é dobrado (se passar de 9, subtrai-se 9) e a soma de tudo precisa ser múltipla de 10. A Amex tem 15 dígitos e CVV de 4; as demais bandeiras geradas aqui têm CVV de 3. A opção de validade vencida ajuda a testar a recusa de cartões expirados.</p>

            <h3>Perguntas frequentes</h3>
            <Pergunta pergunta="Esses documentos existem de verdade?">
                Não. Eles apenas passam na validação matemática. Um CPF, CNPJ ou cartão gerado pode, por coincidência, pertencer a alguém, por isso use só em ambientes de teste.
            </Pergunta>
            <Pergunta pergunta="Posso usar os cartões gerados para comprar?">
                Não. Eles só passam na validação de formato e no Luhn: não existe conta, limite nem banco por trás. Para simular pagamentos aprovados ou recusados, use os cartões de teste oficiais do sandbox do seu provedor de pagamento.
            </Pergunta>
            <Pergunta pergunta="Meus dados são enviados para algum servidor?">
                Não. A geração e a validação acontecem no seu navegador. Só o cliente fictício consulta as APIs públicas Random User e ViaCEP.
            </Pergunta>
            <Pergunta pergunta="Para que serve o histórico?">
                Para recuperar um valor usado num teste anterior sem precisar gerar de novo. Ele fica no armazenamento local do navegador e pode ser apagado no botão Limpar.
            </Pergunta>

            <p className="aviso"><strong>Uso responsável:</strong> esta ferramenta serve para testes de software, homologação e ensino. Usar dados gerados para enganar pessoas, empresas ou órgãos públicos é crime.</p>
        </section>
    );
}
