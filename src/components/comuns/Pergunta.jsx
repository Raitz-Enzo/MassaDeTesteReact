export default function Pergunta({ pergunta, children }) {
    return (
        <details>
            <summary>{pergunta}</summary>
            <p>{children}</p>
        </details>
    );
}
