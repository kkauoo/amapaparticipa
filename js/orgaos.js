const orgaos = window.DadosPesquisa.orgaos;

const listaOrgaos = document.getElementById("lista-orgaos");

const campoPesquisa = document.getElementById("pesquisa-orgao");

const filtrosCategoria = document.querySelectorAll(
    'input[name="categoria"]'
);

const quantidadeOrgaos = document.getElementById(
    "quantidade-orgaos"
);

const mensagemSemResultados = document.getElementById(
    "mensagem-sem-resultados"
);

const modal = document.getElementById("modal-orgao");

const modalDetalhes = document.getElementById(
    "modal-orgao-detalhes"
);

const fecharModal = document.getElementById("fechar-modal");

function filtrarPesquisa(valor) {
    return valor
        .replace(/[^\p{L}\p{M}0-9 -]/gu, "")
        .trimStart()
        .slice(0, 50);
}

function criarCard(orgao) {

    return `
        <article class="card-orgao">

            <div class="card-orgao-topo">

                <div class="card-orgao-identificacao">

                    <h3>${orgao.nome}</h3>

                    <span class="orgao-categoria">
                        ${orgao.categoria}
                    </span>

                </div>

            </div>

            <div class="card-orgao-informacoes">

                <p>
                    <strong>Localização:</strong>
                    ${orgao.localizacao}
                </p>

                <p class="orgao-descricao-resumida">
                    ${orgao.descricao}
                </p>

            </div>

            <div class="card-orgao-contatos">

                <a href="#" aria-disabled="true" onclick="return false">
                    <span><svg class="ap-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4c0 2-2 3-4 2C9 19 5 15 3 7c-1-2 0-4 2-4Z"/></svg></span>
                    ${orgao.telefone}
                </a>

                <a href="#" aria-disabled="true" onclick="return false">
                    <span><svg class="ap-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg></span>
                    ${orgao.email}
                </a>

                <a
                    href="#" aria-disabled="true" onclick="return false"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <span><svg class="ap-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11a9 9 0 0 1-9 9 10 10 0 0 1-4-1l-5 2 1-5a9 9 0 1 1 17-5Z"/><path d="M8 11h8"/></svg></span>
                    WhatsApp
                </a>

            </div>

            <button
                type="button"
                class="btn-detalhes-orgao"
                data-orgao-id="${orgao.id}"
            >
                Ver informações
            </button>

        </article>
    `;
}

function carregarOrgaos() {

    const nomePesquisado =
        campoPesquisa.value.trim().toLowerCase();

    const categoriasSelecionadas = Array.from(filtrosCategoria)
        .filter(filtro => filtro.checked)
        .map(filtro => filtro.value);

    const resultados = orgaos.filter(orgao => {

        const correspondeNome =
            orgao.nome.toLowerCase().includes(nomePesquisado);

        const correspondeCategoria =
            categoriasSelecionadas.includes(orgao.categoria);

        if (
            nomePesquisado &&
            categoriasSelecionadas.length > 0
        ) {
            return correspondeNome || correspondeCategoria;
        }

        if (nomePesquisado) {
            return correspondeNome;
        }

        if (categoriasSelecionadas.length > 0) {
            return correspondeCategoria;
        }

        return true;
    });

    listaOrgaos.innerHTML =
        resultados.map(criarCard).join("");

    quantidadeOrgaos.textContent =
        `${resultados.length} ${
            resultados.length === 1
                ? "órgão encontrado"
                : "órgãos encontrados"
        }`;

    mensagemSemResultados.hidden =
        resultados.length > 0;
}

function abrirModal(id) {

    const orgao = orgaos.find(
        item => item.id === Number(id)
    );

    if (!orgao) {
        return;
    }

    modalDetalhes.innerHTML = `
        <div class="modal-orgao-cabecalho">

            <div>

                <span class="orgao-categoria">
                    ${orgao.categoria}
                </span>

                <h2 id="modal-orgao-nome">
                    ${orgao.nome}
                </h2>

            </div>

        </div>

        <div class="modal-orgao-secao">

            <h3>Sobre o órgão</h3>

            <p>${orgao.descricao}</p>

        </div>

        <div class="modal-orgao-secao">

            <h3>Localização</h3>

            <p>${orgao.localizacao}</p>

        </div>

        <div class="modal-orgao-secao">

            <h3>Contatos</h3>

            <div class="modal-orgao-contatos">

                <p>
                    <strong>Telefone:</strong>
                    ${orgao.telefone}
                </p>

                <p>
                    <strong>E-mail:</strong>
                    ${orgao.email}
                </p>

                <p>
                    <strong>WhatsApp:</strong>
                    ${orgao.whatsapp}
                </p>

            </div>

            <div class="modal-orgao-acoes">

                <a href="#" aria-disabled="true" onclick="return false">
                    Ligar
                </a>

                <a href="#" aria-disabled="true" onclick="return false">
                    Enviar e-mail
                </a>

                <a
                    href="#" aria-disabled="true" onclick="return false"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Enviar mensagem
                </a>

            </div>

        </div>
    `;

    modal.classList.add("ativo");

    modal.setAttribute("aria-hidden", "false");

    fecharModal.focus();
}

function fecharJanelaModal() {

    modal.classList.remove("ativo");

    modal.setAttribute("aria-hidden", "true");
}

campoPesquisa.addEventListener("beforeinput", function (event) {

    if (event.isComposing || !event.data) {
        return;
    }

    if (/[^\p{L}\p{M}0-9 -]/u.test(event.data)) {

        event.preventDefault();
        return;
    }

    const inicio = this.selectionStart;
    const fim = this.selectionEnd;

    const novoValor =
        this.value.slice(0, inicio) +
        event.data +
        this.value.slice(fim);

    if (novoValor.startsWith(" ")) {

        event.preventDefault();
    }
});

campoPesquisa.addEventListener("input", function (event) {

    if (event.isComposing) {
        return;
    }

    const valorAnterior = this.value;
    const posicao = this.selectionStart;

    const valorFiltrado = filtrarPesquisa(valorAnterior);

    if (valorAnterior !== valorFiltrado) {

        const novaPosicao = filtrarPesquisa(
            valorAnterior.slice(0, posicao)
        ).length;

        this.value = valorFiltrado;

        this.setSelectionRange(
            novaPosicao,
            novaPosicao
        );
    }

    carregarOrgaos();
});

campoPesquisa.addEventListener("compositionend", function () {

    this.value = filtrarPesquisa(this.value);

    carregarOrgaos();
});

filtrosCategoria.forEach(filtro => {

    filtro.addEventListener(
        "change",
        carregarOrgaos
    );
});

document.getElementById("limpar-filtros")
    .addEventListener("click", () => {

        campoPesquisa.value = "";

        filtrosCategoria.forEach(filtro => {

            filtro.checked = false;
        });

        carregarOrgaos();
    });

listaOrgaos.addEventListener("click", event => {

    const botao = event.target.closest(
        ".btn-detalhes-orgao"
    );

    if (botao) {

        abrirModal(botao.dataset.orgaoId);
    }
});

fecharModal.addEventListener(
    "click",
    fecharJanelaModal
);

modal.addEventListener("click", event => {

    if (event.target === modal) {

        fecharJanelaModal();
    }
});

document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        modal.classList.contains("ativo")
    ) {

        fecharJanelaModal();
    }
});

function carregarAvatarUsuario() {

    const emailLogado =
        sessionStorage.getItem("usuarioLogado");

    const usuarios =
        JSON.parse(localStorage.getItem("usuarios")) || [];

    const usuario = usuarios.find(
        item => item.email === emailLogado
    );

    const iniciaisElemento =
        document.getElementById("iniciais-usuario");

    if (!iniciaisElemento) {
        return;
    }

    if (usuario && usuario.nome) {

        const iniciais = usuario.nome
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(nome => nome.charAt(0).toUpperCase())
            .join("");

        iniciaisElemento.textContent = iniciais;

    } else {

        iniciaisElemento.textContent = "U";
    }
}

carregarOrgaos();

carregarAvatarUsuario();

const orgaoSelecionado =
    new URLSearchParams(location.search).get("id");

if (orgaoSelecionado) {

    abrirModal(orgaoSelecionado);
}
