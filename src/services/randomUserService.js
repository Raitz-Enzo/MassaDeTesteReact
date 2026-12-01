import { buscarJson } from "./http.js";

const URL_RANDOM_USER = "https://randomuser.me/api/?nat=br&inc=name,email,cell,dob&noinfo";

/** Pessoa fictícia brasileira: nome, e-mail, celular e nascimento. */
export async function buscarPessoa(sinal) {
    const dados = await buscarJson(URL_RANDOM_USER, { sinal });
    const p = dados.results[0];
    return {
        nome: p.name.first + " " + p.name.last,
        email: p.email.replace("@example.com", "@exemplo.com"),
        telefone: p.cell,
        nascimento: p.dob.date.slice(0, 10)
    };
}
