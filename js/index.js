const detalhes = document.getElementById("detalhes");

const idOcorrencia =
    new URLSearchParams(location.search).get("id") ||
    localStorage.getItem("ocorrenciaSelecionada");

const ocorrenciasSalvas =
    localStorage.getItem("ocorrencias") ||
    JSON.stringify(window.DadosPesquisa.ocorrencias);

const nomesCategorias = {
    "infraestrutura": "Infraestrutura viária",
    "saneamento": "Saneamento e drenagem",
    "meio-ambiente": "Meio ambiente (legado)",
    "iluminacao-publica": "Iluminação pública",
    "transporte": "Infraestrutura de transporte",
    "limpeza-urbana": "Limpeza urbana",
    "espacos-publicos": "Conservação de espaços públicos",
    "outros": "Outros (legado)"
};

const nomesStatus = {
    "pendente": "Pendente",
    "em-analise": "Em análise",
    "encaminhada": "Encaminhada",
    "em-andamento": "Em andamento",
    "resolvida": "Resolvida",
    "recusada": "Recusada"
};

if (!idOcorrencia || !ocorrenciasSalvas) {

    detalhes.innerHTML = `
        <div class="mensagem-erro">
            <h1>Ocorrência não encontrada</h1>

            <p>
                Não foi possível encontrar os dados desta ocorrência.
            </p>
        </div>
    `;

} else {

    let ocorrencias = [];

    try {

        const dados = JSON.parse(ocorrenciasSalvas);

        ocorrencias = Array.isArray(dados) ? dados : [];

    } catch {

        ocorrencias = [];
    }

    const ocorrencia = ocorrencias.find(function (item) {

        return String(item.id) === String(idOcorrencia);

    });

    if (!ocorrencia || (ocorrencia.status === "recusada" && !AP.ehAutor(ocorrencia) && !AP.administrativo())) {

        detalhes.innerHTML = `
            <div class="mensagem-erro">
                <h1>Ocorrência não encontrada</h1>

                <p>
                    Não foi possível encontrar os dados desta ocorrência.
                </p>
            </div>
        `;

    } else {

        const primeiraFoto =
            ocorrencia.fotos &&
            ocorrencia.fotos.length > 0
                ? ocorrencia.fotos[0]
                : "";

        const artigo = document.createElement("article");

        artigo.className = "detalhes-card";

        if (primeiraFoto) {

            const imagem = document.createElement("img");

            imagem.src = primeiraFoto;

            imagem.className = "detalhes-imagem";

            imagem.alt = ocorrencia.titulo;

            artigo.appendChild(imagem);
        }

        const titulo = document.createElement("h1");

        titulo.textContent = ocorrencia.titulo;

        artigo.appendChild(titulo);

        function adicionarInformacao(rotulo, valor) {

            const paragrafo = document.createElement("p");

            const destaque = document.createElement("strong");

            destaque.textContent = rotulo + ": ";

            paragrafo.appendChild(destaque);

            paragrafo.appendChild(
                document.createTextNode(valor)
            );

            artigo.appendChild(paragrafo);
        }

        adicionarInformacao(
            "Categoria",
            nomesCategorias[ocorrencia.categoria] || "Outros"
        );

        adicionarInformacao(
            "Localização",
            ocorrencia.local || "Não informada"
        );

        adicionarInformacao(
            "Descrição",
            ocorrencia.descricao || "Não informada"
        );

        adicionarInformacao(
            "Status",
            nomesStatus[ocorrencia.status] || "Pendente"
        );

        adicionarInformacao("Protocolo", ocorrencia.protocolo || "Não informado");
        if (ocorrencia.orgao) adicionarInformacao("Órgão responsável", ocorrencia.orgao);
        if (ocorrencia.status === "recusada" && (AP.ehAutor(ocorrencia) || AP.administrativo())) adicionarInformacao("Justificativa", ocorrencia.justificativa || "Não informada");

        detalhes.replaceChildren(artigo);
    }
}
