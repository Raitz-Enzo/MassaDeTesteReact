/* Web APIs do navegador (Incremento 6 do Projeto 2): Clipboard, Blob + download,
   Web Share. Não dependem de React, então ficam fora dos componentes. */

export async function copiarTexto(texto) {
    try {
        await navigator.clipboard.writeText(texto);
    } catch {
        // Reserva para navegadores sem Clipboard API ou página fora de HTTPS
        const area = document.createElement("textarea");
        area.value = texto;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
    }
}

export function baixarArquivo(nome, conteudo, tipoMime) {
    const blob = new Blob([conteudo], { type: tipoMime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = nome;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function nomeArquivo(extensao) {
    const data = new Date().toISOString().slice(0, 10);
    return `massa-de-teste-${data}.${extensao}`;
}

// Exportações do gerador: itens = [{ tipo, valor }]
export function exportarTxt(itens) {
    baixarArquivo(nomeArquivo("txt"), itens.map((i) => i.valor).join("\r\n"), "text/plain;charset=utf-8");
}

export function exportarCsv(itens) {
    const linhas = ["tipo;valor", ...itens.map((i) => i.tipo + ";" + i.valor)];
    // BOM no início para o Excel abrir os acentos corretamente
    baixarArquivo(nomeArquivo("csv"), "﻿" + linhas.join("\r\n"), "text/csv;charset=utf-8");
}

export function exportarJson(itens) {
    baixarArquivo(nomeArquivo("json"), JSON.stringify(itens, null, 2), "application/json");
}

export const podeCompartilhar = typeof navigator !== "undefined" && typeof navigator.share === "function";

export async function compartilhar(titulo, texto) {
    try {
        await navigator.share({ title: titulo, text: texto });
    } catch {
        // Usuário cancelou o compartilhamento; nada a fazer.
    }
}
