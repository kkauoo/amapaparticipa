const ocorrenciasMock = window.DadosPesquisa.ocorrencias;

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

const grade = document.getElementById("grade-ocorrencias");
const mensagemVazia = document.getElementById("mensagem-vazia");
const listaCategorias = document.getElementById("lista-categorias");
const campoBusca = document.getElementById("buscar-ocorrencias");
const filtroCategoria = document.getElementById("filtro-categoria");
const botaoFiltros = document.getElementById("botao-filtros");
const painelFiltros = document.getElementById("painel-filtros");
const avatarUsuario = document.getElementById("avatar-usuario");
const filtrosAtivos = document.getElementById("filtros-ativos");
const listaFiltrosAtivos = document.getElementById("lista-filtros-ativos");
const limparFiltros = document.getElementById("limpar-filtros");
const botaoMenu = document.getElementById("botao-menu");
const menuPrincipal = document.getElementById("menu-principal");

let categoriaAtual = "todas";
let statusAtual = "todas";


// ===== CARREGAR OCORRÊNCIAS =====

function carregarOcorrencias() {
    try {
        const dados = localStorage.getItem("ocorrencias");

        if (!dados) {
            try {
                localStorage.setItem(
                    "ocorrencias",
                    JSON.stringify(ocorrenciasMock)
                );
            } catch (erro) {
                console.warn(
                    "Não foi possível armazenar os dados iniciais.",
                    erro
                );
            }

            return ocorrenciasMock;
        }

        const salvas = JSON.parse(dados);

        if (!Array.isArray(salvas)) {
            throw new Error(
                "Os dados de ocorrências não são uma lista válida."
            );
        }

        return salvas;

    } catch (erro) {
        console.error("Erro ao carregar ocorrências:", erro);
        return [];
    }
}


// ===== AVATAR DO USUÁRIO =====

function mostrarAvatar() {
    if (!avatarUsuario) {
        return;
    }

    const usuarioLogado = sessionStorage.getItem("usuarioLogado");

    if (!usuarioLogado) {
        avatarUsuario.textContent = "?";

        avatarUsuario.href = "login.html";

        avatarUsuario.title = "Fazer login";

        avatarUsuario.setAttribute(
            "aria-label",
            "Fazer login"
        );

        return;
    }

    avatarUsuario.href = "perfil.html";

    avatarUsuario.title = "Meu perfil";

    avatarUsuario.setAttribute(
        "aria-label",
        "Acessar meu perfil"
    );

    const usuarios = JSON.parse(
        localStorage.getItem("usuarios") || "[]"
    );

    const usuario = usuarios.find(function (item) {
        return item.email === usuarioLogado;
    });

    if (usuario && usuario.nome) {
        const partesNome = usuario.nome.trim().split(/\s+/);

        const iniciais = partesNome.length > 1
            ? partesNome[0][0] +
                partesNome[partesNome.length - 1][0]
            : partesNome[0].substring(0, 2);

        avatarUsuario.textContent = iniciais.toUpperCase();

    } else {
        avatarUsuario.textContent =
            usuarioLogado.substring(0, 2).toUpperCase();
    }
}


// ===== FORMATAR DATA =====

function formatarData(dataISO) {
    if (!dataISO) {
        return "Data não informada";
    }

    const partes = dataISO.split("-");

    if (partes.length !== 3) {
        return dataISO;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


// ===== NORMALIZAR PESQUISA =====

function normalizarBusca(valor) {
    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/-/g, " ")
        .trim();
}


// ===== CRIAR CARD =====

function criarCard(ocorrencia) {
    const card = document.createElement("div");

    card.className = "card-ocorrencia";
    card.style.cursor = "pointer";

    card.tabIndex = 0;

    card.setAttribute("role", "link");

    card.setAttribute(
        "aria-label",
        "Ver detalhes de " + ocorrencia.titulo
    );

    function abrirDetalhes() {
        window.location.href =
            "detalhes-ocorrencia.html?id=" +
            encodeURIComponent(ocorrencia.id);
    }

    card.addEventListener("click", abrirDetalhes);

    card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            abrirDetalhes();
        }
    });

    const primeiraFoto =
        Array.isArray(ocorrencia.fotos) &&
        ocorrencia.fotos.length > 0
            ? ocorrencia.fotos[0]
            : "";

    card.innerHTML = `
        <div class="card-imagem"></div>

        <div class="card-corpo">

            <div class="card-categoria">
                <span class="pontinho-categoria"></span>
                <span class="card-nome-categoria"></span>
            </div>

            <div class="card-titulo"></div>

            <div class="card-info card-local"></div>

            <div class="card-info card-data"></div>

            <span class="card-status"></span>

        </div>

        <div class="card-previa">

            <strong>Descrição</strong>

            <p></p>

            <span>
                Clique para ver os detalhes
            </span>

        </div>
    `;

    if (primeiraFoto) {
        card.querySelector(".card-imagem").style.backgroundImage =
            `url(${JSON.stringify(primeiraFoto)})`;
    }

    const categoria = card.querySelector(".card-categoria");

    if (Object.hasOwn(nomesCategorias, ocorrencia.categoria)) {
        categoria.classList.add(
            "cat-" + ocorrencia.categoria
        );
    }

    card.querySelector(".card-nome-categoria").textContent =
        nomesCategorias[ocorrencia.categoria] || "Outros";

    card.querySelector(".card-titulo").textContent =
        ocorrencia.titulo || "Sem título";

    card.querySelector(".card-local").textContent =
        (ocorrencia.local || "Não informado");

    card.querySelector(".card-data").textContent =
        formatarData(ocorrencia.data);

    const status = card.querySelector(".card-status");

    if (Object.hasOwn(nomesStatus, ocorrencia.status)) {
        status.classList.add(
            "status-" + ocorrencia.status
        );
    }

    status.textContent =
        nomesStatus[ocorrencia.status] || "Pendente";

    card.querySelector(".card-previa p").textContent =
        ocorrencia.descricao || "Sem descrição";

    return card;
}


// ===== ATUALIZAR FILTROS ATIVOS =====

function atualizarFiltrosAtivos() {
    listaFiltrosAtivos.innerHTML = "";

    let possuiFiltro = false;

    function adicionarFiltro(texto, tipo, rotulo) {
        const filtro = document.createElement("span");

        filtro.className = "filtro-ativo";

        filtro.textContent = texto;

        const botao = document.createElement("button");

        botao.type = "button";

        botao.dataset.tipo = tipo;

        botao.setAttribute("aria-label", rotulo);

        botao.textContent = "×";

        filtro.appendChild(botao);

        listaFiltrosAtivos.appendChild(filtro);
    }

    if (categoriaAtual !== "todas") {
        possuiFiltro = true;

        adicionarFiltro(
            nomesCategorias[categoriaAtual] || "Categoria",
            "categoria",
            "Remover filtro de categoria"
        );
    }

    if (statusAtual !== "todas") {
        possuiFiltro = true;

        adicionarFiltro(
            nomesStatus[statusAtual] || "Status",
            "status",
            "Remover filtro de status"
        );
    }

    if (campoBusca.value.trim() !== "") {
        possuiFiltro = true;

        adicionarFiltro(
            `Busca: "${campoBusca.value.trim()}"`,
            "busca",
            "Remover busca"
        );
    }

    if (possuiFiltro) {
        filtrosAtivos.classList.remove("escondido");

    } else {
        filtrosAtivos.classList.add("escondido");
    }
}


// ===== RENDERIZAR OCORRÊNCIAS =====

function renderizarOcorrencias() {
    const todas = carregarOcorrencias();

    const palavras = normalizarBusca(campoBusca.value)
        .split(/\s+/)
        .filter(Boolean);

    const filtradas = todas.filter(function (ocorrencia) {
        const bateCategoria =
            categoriaAtual === "todas" ||
            ocorrencia.categoria === categoriaAtual;

        const bateStatus =
            statusAtual === "todas" ||
            ocorrencia.status === statusAtual;

        const textoOcorrencia = normalizarBusca([
            ocorrencia.titulo,
            ocorrencia.local,
            ocorrencia.descricao,
            ocorrencia.protocolo,
            nomesCategorias[ocorrencia.categoria],
            nomesStatus[ocorrencia.status]
        ].filter(Boolean).join(" "));

        const bateBusca = palavras.every(function (palavra) {
            return textoOcorrencia.includes(palavra);
        });

        return ocorrencia.status !== "recusada" && bateCategoria && bateStatus && bateBusca;
    });

    grade.innerHTML = "";

    if (filtradas.length === 0) {
        mensagemVazia.classList.remove("escondido");

    } else {
        mensagemVazia.classList.add("escondido");

        filtradas.forEach(function (ocorrencia) {
            grade.appendChild(criarCard(ocorrencia));
        });
    }

    atualizarFiltrosAtivos();
}


// ===== FILTRO POR CATEGORIA NA LATERAL =====

listaCategorias.addEventListener("click", function (event) {
    const item = event.target.closest(".categoria");

    if (!item) {
        return;
    }

    document.querySelectorAll(".categoria")
        .forEach(function (categoria) {
            categoria.classList.remove("ativa");
        });

    item.classList.add("ativa");

    categoriaAtual = item.dataset.categoria;

    filtroCategoria.value = categoriaAtual;

    renderizarOcorrencias();
});


// ===== FILTRO POR CATEGORIA NO SELECT =====

filtroCategoria.addEventListener("change", function () {
    categoriaAtual = this.value;

    document.querySelectorAll(".categoria")
        .forEach(function (categoria) {
            categoria.classList.remove("ativa");
        });

    const categoriaLateral = document.querySelector(
        `.categoria[data-categoria="${categoriaAtual}"]`
    );

    if (categoriaLateral) {
        categoriaLateral.classList.add("ativa");
    }

    renderizarOcorrencias();
});


// ===== ABRIR E FECHAR FILTROS =====

botaoFiltros.addEventListener("click", function () {
    painelFiltros.classList.toggle("escondido");

    botaoFiltros.setAttribute(
        "aria-expanded",
        String(!painelFiltros.classList.contains("escondido"))
    );
});


// ===== FILTRO POR STATUS =====

painelFiltros.addEventListener("click", function (event) {
    const botao = event.target.closest(".filtro-status");

    if (!botao) {
        return;
    }

    document.querySelectorAll(".filtro-status")
        .forEach(function (filtro) {
            filtro.classList.remove("ativo");
        });

    botao.classList.add("ativo");

    statusAtual = botao.dataset.status;

    renderizarOcorrencias();
});


// ===== REMOVER FILTROS INDIVIDUAIS =====

listaFiltrosAtivos.addEventListener("click", function (event) {
    const botao = event.target.closest("button");

    if (!botao) {
        return;
    }

    const tipo = botao.dataset.tipo;

    if (tipo === "categoria") {
        categoriaAtual = "todas";

        filtroCategoria.value = "todas";

        document.querySelectorAll(".categoria")
            .forEach(function (categoria) {
                categoria.classList.remove("ativa");
            });

        const todasCategorias = document.querySelector(
            '.categoria[data-categoria="todas"]'
        );

        if (todasCategorias) {
            todasCategorias.classList.add("ativa");
        }
    }

    if (tipo === "status") {
        statusAtual = "todas";

        document.querySelectorAll(".filtro-status")
            .forEach(function (filtro) {
                filtro.classList.remove("ativo");
            });

        const todosStatus = document.querySelector(
            '.filtro-status[data-status="todas"]'
        );

        if (todosStatus) {
            todosStatus.classList.add("ativo");
        }
    }

    if (tipo === "busca") {
        campoBusca.value = "";
    }

    renderizarOcorrencias();
});


// ===== LIMPAR TODOS OS FILTROS =====

limparFiltros.addEventListener("click", function () {
    categoriaAtual = "todas";

    statusAtual = "todas";

    campoBusca.value = "";

    filtroCategoria.value = "todas";

    document.querySelectorAll(".categoria")
        .forEach(function (categoria) {
            categoria.classList.remove("ativa");
        });

    const todasCategorias = document.querySelector(
        '.categoria[data-categoria="todas"]'
    );

    if (todasCategorias) {
        todasCategorias.classList.add("ativa");
    }

    document.querySelectorAll(".filtro-status")
        .forEach(function (filtro) {
            filtro.classList.remove("ativo");
        });

    const todosStatus = document.querySelector(
        '.filtro-status[data-status="todas"]'
    );

    if (todosStatus) {
        todosStatus.classList.add("ativo");
    }

    renderizarOcorrencias();
});


// ===== BUSCA =====

campoBusca.addEventListener(
    "input",
    renderizarOcorrencias
);


// ===== MENU =====

botaoMenu.addEventListener("click", function () {
    const menuAberto = menuPrincipal.classList.toggle("aberto");

    botaoMenu.setAttribute(
        "aria-expanded",
        String(menuAberto)
    );
});


// ===== INICIALIZAÇÃO =====

mostrarAvatar();

renderizarOcorrencias();
