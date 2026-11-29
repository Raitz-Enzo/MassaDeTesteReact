// O "toast" de confirmação ("Copiado!"). A classe visivel vem do estado, não de classList.
export default function AvisoRapido({ mensagem, visivel }) {
    return (
        <div className={"aviso-rapido" + (visivel ? " visivel" : "")} role="status" aria-live="polite">
            {mensagem}
        </div>
    );
}
