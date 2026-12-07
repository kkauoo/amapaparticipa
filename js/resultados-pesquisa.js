(function () {
    const campo = document.getElementById("busca-global");

    const lista = document.getElementById("pesquisa-lista");

    const contagem = document.getElementById("pesquisa-contagem");

    const filtros = document.querySelectorAll(
        ".pesquisa-filtros button"
    );

    const normalizar = valor => String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/-/g, " ")
        .trim();

    const email = String(
        sessionStorage.getItem("usuarioLogado") || ""
    ).trim().toLowerCase();

    const termo = (
        new URLSearchParams(location.search).get("q") || ""
    ).trim().slice(0, 200);

    campo.value = termo;

    let tipo = "todos";

    function lerOcorrencias() {
        try {
            const dados = localStorage.getItem("ocorrencias");

            if (dados === null) {
                return window.DadosPesquisa.ocorrencias;
            }

            const registros = JSON.parse(dados);

            return Array.isArray(registros) ? registros : [];

        } catch {
            return [];
        }
    }

    function criarIndice() {
        const itens = [];

        for (const ocorrencia of lerOcorrencias()) {

            if (
                !ocorrencia ||
                ocorrencia.id == null ||
                !ocorrencia.titulo
            ) {
                continue;
            }

            const minha = Boolean(
                email &&
                String(ocorrencia.usuarioEmail || "")
                    .trim()
                    .toLowerCase() === email
            );

            if (ocorrencia.status === "recusada" && !minha) continue;
            itens.push({
                tipo: "ocorrencias",
                privada: ocorrencia.status === "recusada",

                minha: minha,

                titulo: ocorrencia.titulo,

                descricao: [
                    ocorrencia.local,
                    ocorrencia.categoria,
                    ocorrencia.descricao
                ].filter(Boolean).join(" · "),

                termos: [
                    ocorrencia.status,
                    ocorrencia.protocolo
                ].filter(Boolean).join(" "),

                url: "detalhes-ocorrencia.html?id=" +
                    encodeURIComponent(ocorrencia.id)
            });
        }

        for (const orgao of window.DadosPesquisa.orgaos) {

            itens.push({
                tipo: "orgaos",

                titulo: orgao.nome,

                descricao: [
                    orgao.categoria,
                    orgao.localizacao,
                    orgao.descricao
                ].join(" · "),

                termos: orgao.email,

                url: "orgaos.html?id=" +
                    encodeURIComponent(orgao.id)
            });
        }

        for (const pagina of window.IndicePaginas) {

            if (!pagina.privado || email) {

                itens.push({
                    ...pagina,
                    tipo: "paginas"
                });
            }
        }

        return itens;
    }

    function elemento(tag, texto, classe) {
        const el = document.createElement(tag);

        el.textContent = texto;

        if (classe) {
            el.className = classe;
        }

        return el;
    }

    function renderizar() {
        lista.replaceChildren();

        const palavras = normalizar(termo)
            .split(/\s+/)
            .filter(Boolean);

        if (!palavras.length) {

            contagem.textContent =
                "Digite um termo para pesquisar.";

            return;
        }

        const resultados = criarIndice().filter(item => {

            const correspondeTipo =
                tipo === "todos" ||
                (
                    tipo === "minhas"
                        ? item.minha
                        : item.tipo === tipo
                );

            const texto = normalizar([
                item.titulo,
                item.descricao,
                item.termos
            ].join(" "));

            return (!item.privada || tipo === "minhas") && correspondeTipo &&
                palavras.every(palavra =>
                    texto.includes(palavra)
                );
        });

        contagem.textContent = `
            ${resultados.length}
            ${
                resultados.length === 1
                    ? "resultado encontrado"
                    : "resultados encontrados"
            }
            para “${termo}”.
        `;

        if (!resultados.length) {

            lista.append(
                elemento(
                    "p",
                    "Nenhum resultado encontrado. Tente outro termo ou filtro."
                )
            );

            return;
        }

        for (const item of resultados) {

            const card = elemento(
                "article",
                "",
                "pesquisa-card"
            );

            const rotulo = item.minha
                ? "Minhas ocorrências"
                : ({
                    ocorrencias: "Ocorrências",
                    orgaos: "Órgãos cadastrados",
                    paginas: "Páginas e funcionalidades"
                })[item.tipo];

            card.append(
                elemento(
                    "span",
                    rotulo,
                    "pesquisa-tipo"
                ),

                elemento(
                    "h2",
                    item.titulo
                )
            );

            const desc = String(item.descricao || "");

            card.append(
                elemento(
                    "p",
                    desc.length > 280
                        ? desc.slice(0, 280) + "…"
                        : desc
                )
            );

            const link = elemento(
                "a",
                "Acessar " + item.titulo
            );

            link.href = item.url;

            card.append(link);

            lista.append(card);
        }
    }

    filtros.forEach(botao => {

        if (botao.dataset.tipo === "minhas" && !email) {
            botao.hidden = true;
        }

        botao.addEventListener("click", () => {

            tipo = botao.dataset.tipo;

            filtros.forEach(b => {

                b.setAttribute(
                    "aria-pressed",
                    String(b === botao)
                );
            });

            renderizar();
        });
    });

    document.getElementById("form-pesquisa-resultados")
        .addEventListener("submit", event => {

            if (!campo.value.trim()) {

                event.preventDefault();

                campo.setCustomValidity(
                    "Informe um termo para pesquisar."
                );

                campo.reportValidity();
            }
        });

    campo.addEventListener("input", () => {

        campo.setCustomValidity("");
    });

    renderizar();

})();