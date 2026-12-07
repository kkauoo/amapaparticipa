function carregarUsuarios() {
    try {
        const dados = JSON.parse(
            localStorage.getItem("usuarios") || "[]"
        );

        return Array.isArray(dados) ? dados : [];

    } catch {
        return [];
    }
}

function obterUsuarioAtual() {

    const emailLogado = sessionStorage.getItem("usuarioLogado");

    if (!emailLogado) {
        return null;
    }

    return carregarUsuarios().find(usuario =>
        usuario.email &&
        usuario.email.toLowerCase() === emailLogado.toLowerCase()
    ) || null;
}

function mascararEmail(email) {

    if (!email || !email.includes("@")) {
        return "Não informado";
    }

    const [usuario, dominio] = email.split("@");

    if (usuario.length <= 2) {
        return `${usuario[0] || "*"}***@${dominio}`;
    }

    return `${usuario.slice(0, 2)}***@${dominio}`;
}

function mascararCPF(cpf) {

    const numeros = String(cpf || "").replace(/\D/g, "");

    if (numeros.length !== 11) {
        return "Não informado";
    }

    return `***.***.${numeros.slice(6, 9)}-${numeros.slice(9)}`;
}

function mascararTelefone(telefone) {

    const numeros = String(telefone || "").replace(/\D/g, "");

    if (numeros.length < 10) {
        return "Não informado";
    }

    return `(${numeros.slice(0, 2)}) *****-${numeros.slice(-4)}`;
}

function obterIniciais(nome) {

    if (!nome) {
        return "?";
    }

    return nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(parte => parte[0])
        .join("")
        .toUpperCase();
}

function preencherTexto(id, texto) {

    const elemento = document.getElementById(id);

    if (elemento) {
        elemento.textContent = texto;
    }
}

function carregarPerfil() {

    const usuario = obterUsuarioAtual();

    if (!usuario) {

        alert("Faça login para acessar seu perfil.");

        window.location.href = "login.html";

        return;
    }

    const iniciais = obterIniciais(usuario.nome);

    const emailMascarado = mascararEmail(usuario.email);

    preencherTexto("avatar-topo", iniciais);
    preencherTexto("avatar-lateral", iniciais);
    preencherTexto("avatar-principal", iniciais);

    preencherTexto("nome-lateral", usuario.nome || "Usuário");
    preencherTexto("nome-usuario", usuario.nome || "Não informado");
    preencherTexto("email-resumo", emailMascarado);

    preencherTexto("nome-detalhe", usuario.nome || "Não informado");
    preencherTexto("email-detalhe", emailMascarado);
    preencherTexto("cpf-detalhe", mascararCPF(usuario.cpf));
    preencherTexto("telefone-detalhe", mascararTelefone(usuario.telefone));
}

function formatarCPF(valor) {

    const numeros = String(valor || "")
        .replace(/\D/g, "")
        .slice(0, 11);

    return numeros
        .replace(/^(\d{3})(\d)/, "$1.$2")
        .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

function formatarTelefone(valor) {

    const numeros = String(valor || "")
        .replace(/\D/g, "")
        .slice(0, 11);

    if (numeros.length <= 2) {
        return numeros ? `(${numeros}` : "";
    }

    const ddd = numeros.slice(0, 2);

    const restante = numeros.slice(2);

    if (restante.length <= 4) {
        return `(${ddd}) ${restante}`;
    }

    if (numeros.length <= 10) {

        return `(${ddd}) ${restante.slice(0, 4)}-${restante.slice(4)}`;
    }

    return `(${ddd}) ${restante.slice(0, 5)}-${restante.slice(5)}`;
}

function validarCPF(cpf) {

    const numeros = String(cpf || "").replace(/\D/g, "");

    if (
        numeros.length !== 11 ||
        /^(\d)\1{10}$/.test(numeros)
    ) {
        return false;
    }

    for (let tamanho = 9; tamanho <= 10; tamanho++) {

        let soma = 0;

        for (let i = 0; i < tamanho; i++) {

            soma += Number(numeros[i]) * (tamanho + 1 - i);
        }

        let digito = (soma * 10) % 11;

        if (digito === 10) {
            digito = 0;
        }

        if (digito !== Number(numeros[tamanho])) {
            return false;
        }
    }

    return true;
}

function validarEmailPerfil(valor) {

    return /^[a-zA-Z0-9_+-]+(?:\.[a-zA-Z0-9_+-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/.test(valor);
}

function senhaContemCaracteresInvalidos(valor) {

    return /[\s\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200D\uFE0F\u20E3]/u.test(valor);
}

function filtrarCaracteresSenha(valor) {

    return valor
        .replace(
            /[\s\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200D\uFE0F\u20E3]/gu,
            ""
        )
        .slice(0, 20);
}

const botaoSair = document.getElementById("botao-sair");

const botaoEditar = document.getElementById("botao-editar");

const modalVerificacao = document.getElementById("modal-verificacao");

const formularioVerificacao = document.getElementById("form-verificacao");

const campoSenhaVerificacao = document.getElementById("senha-verificacao");

const erroVerificacao = document.getElementById("erro-verificacao");

const fecharVerificacao = document.getElementById("fechar-verificacao");

const edicaoPerfil = document.getElementById("edicao-perfil");

const formularioEdicao = document.getElementById("form-edicao-perfil");

const erroEdicao = document.getElementById("erro-edicao-perfil");

const campoNome = document.getElementById("editar-nome");

const campoEmail = document.getElementById("editar-email");

const campoCPF = document.getElementById("editar-cpf");

const campoTelefone = document.getElementById("editar-telefone");

const tituloModal = document.getElementById("titulo-verificacao");

const descricaoModal = modalVerificacao.querySelector(
    ".modal-verificacao-conteudo > p"
);

const alternarSenhaVerificacao = document.getElementById(
    "alternar-senha-verificacao"
);

const modalAlterarSenha = document.getElementById(
    "modal-alterar-senha"
);

const botaoAlterarSenha = document.getElementById(
    "botao-alterar-senha"
);

const fecharAlterarSenha = document.getElementById(
    "fechar-alterar-senha"
);

const cancelarAlterarSenha = document.getElementById(
    "cancelar-alterar-senha"
);

const formAlterarSenha = document.getElementById(
    "form-alterar-senha"
);

const senhaAtual = document.getElementById("senha-atual");

const novaSenha = document.getElementById("nova-senha");

const confirmarNovaSenha = document.getElementById(
    "confirmar-nova-senha"
);

const erroAlterarSenha = document.getElementById(
    "erro-alterar-senha"
);

const camposAlteracaoSenha = [
    senhaAtual,
    novaSenha,
    confirmarNovaSenha
];

const botoesAlternarSenha = modalAlterarSenha.querySelectorAll(
    ".alternar-senha"
);

botaoSair.addEventListener("click", function () {

    sessionStorage.removeItem("usuarioLogado");

    window.location.href = "login.html";
});

function definirVisibilidadeSenha(visivel) {

    campoSenhaVerificacao.type = visivel
        ? "text"
        : "password";

    const rotulo = visivel
        ? "Ocultar senha"
        : "Mostrar senha";

    alternarSenhaVerificacao.setAttribute(
        "aria-label",
        rotulo
    );

    alternarSenhaVerificacao.title = rotulo;

    alternarSenhaVerificacao.querySelector("img").src = visivel
        ? "../img/olhoaberto.png"
        : "../img/olhofechado.png";
}

alternarSenhaVerificacao.addEventListener("click", function () {

    definirVisibilidadeSenha(
        campoSenhaVerificacao.type === "password"
    );
});

campoSenhaVerificacao.addEventListener("input", function () {

    erroVerificacao.textContent =
        senhaContemCaracteresInvalidos(this.value)
            ? "A senha não pode conter espaços ou emojis."
            : "";
});

function mostrarVerificacao() {

    definirVisibilidadeSenha(false);

    formularioVerificacao.hidden = false;

    edicaoPerfil.hidden = true;

    tituloModal.textContent = "Confirmar identidade";

    descricaoModal.textContent =
        "Informe sua senha atual para continuar com a edição do perfil.";
}

function abrirModal() {

    mostrarVerificacao();

    formularioVerificacao.reset();

    formularioEdicao.reset();

    erroVerificacao.textContent = "";

    erroEdicao.textContent = "";

    campoEmail.removeAttribute("aria-invalid");

    modalVerificacao.hidden = false;

    campoSenhaVerificacao.focus();
}

function fecharModal() {

    modalVerificacao.hidden = true;

    formularioVerificacao.reset();

    formularioEdicao.reset();

    erroVerificacao.textContent = "";

    erroEdicao.textContent = "";

    campoEmail.removeAttribute("aria-invalid");

    mostrarVerificacao();

    botaoEditar.focus();
}

botaoEditar.addEventListener("click", abrirModal);

fecharVerificacao.addEventListener("click", fecharModal);

modalVerificacao.addEventListener("click", function (event) {

    if (event.target === modalVerificacao) {

        fecharModal();
    }
});

formularioVerificacao.addEventListener("submit", function (event) {

    event.preventDefault();

    const usuario = obterUsuarioAtual();

    if (!usuario) {

        alert("Não foi possível localizar sua conta. Entre novamente.");

        window.location.href = "login.html";

        return;
    }

    const valorSenha = campoSenhaVerificacao.value;

    if (
        senhaContemCaracteresInvalidos(valorSenha) ||
        valorSenha.length < 8 ||
        valorSenha.length > 20
    ) {

        erroVerificacao.textContent =
            "Informe uma senha de 8 a 20 caracteres, sem espaços ou emojis.";

        campoSenhaVerificacao.focus();

        return;
    }

    if (valorSenha !== usuario.senha) {

        erroVerificacao.textContent =
            "Senha incorreta. Tente novamente.";

        campoSenhaVerificacao.focus();

        return;
    }

    campoNome.value = usuario.nome || "";

    campoEmail.value = usuario.email || "";

    campoEmail.removeAttribute("aria-invalid");

    campoCPF.value = formatarCPF(usuario.cpf || "");

    campoTelefone.value = formatarTelefone(usuario.telefone || "");

    formularioVerificacao.reset();

    definirVisibilidadeSenha(false);

    erroVerificacao.textContent = "";

    formularioVerificacao.hidden = true;

    edicaoPerfil.hidden = false;

    tituloModal.textContent = "Editar perfil";

    descricaoModal.textContent =
        "Atualize seus dados pessoais abaixo.";

    campoNome.focus();
});

campoEmail.addEventListener("beforeinput", function (event) {

    if (
        event.data &&
        !event.isComposing &&
        /[^a-zA-Z0-9@._+-]/.test(event.data)
    ) {

        event.preventDefault();
    }
});

campoEmail.addEventListener("input", function (event) {

    if (event.isComposing) {
        return;
    }

    const posicao = this.selectionStart;

    const valorAnterior = this.value;

    const valorFiltrado = valorAnterior.replace(
        /[^a-zA-Z0-9@._+-]/g,
        ""
    );

    if (valorAnterior !== valorFiltrado) {

        const novaPosicao = valorAnterior
            .slice(0, posicao)
            .replace(/[^a-zA-Z0-9@._+-]/g, "")
            .length;

        this.value = valorFiltrado;

        this.setSelectionRange(
            novaPosicao,
            novaPosicao
        );
    }

    this.removeAttribute("aria-invalid");

    erroEdicao.textContent = "";
});

campoEmail.addEventListener("compositionend", function () {

    this.value = this.value.replace(
        /[^a-zA-Z0-9@._+-]/g,
        ""
    );

    this.removeAttribute("aria-invalid");

    erroEdicao.textContent = "";
});

campoCPF.addEventListener("input", function () {

    this.value = formatarCPF(this.value);
});

campoTelefone.addEventListener("input", function () {

    this.value = formatarTelefone(this.value);
});

formularioEdicao.addEventListener("submit", function (event) {

    event.preventDefault();

    erroEdicao.textContent = "";

    const usuarioAtual = obterUsuarioAtual();

    if (!usuarioAtual) {

        alert("Não foi possível localizar sua conta. Entre novamente.");

        window.location.href = "login.html";

        return;
    }

    const nome = campoNome.value.trim();

    const email = campoEmail.value.toLowerCase();

    const cpf = campoCPF.value.replace(/\D/g, "");

    const cpfOriginal = String(usuarioAtual.cpf || "")
        .replace(/\D/g, "");

    const telefone = campoTelefone.value.replace(/\D/g, "");

    if (!/^[\p{L}\s]+$/u.test(nome)) {

        erroEdicao.textContent =
            "Informe um nome válido, usando apenas letras e espaços.";

        campoNome.focus();

        return;
    }

    if (!validarEmailPerfil(email)) {

        campoEmail.setAttribute("aria-invalid", "true");

        erroEdicao.textContent =
            "Informe um e-mail válido, sem espaços ou emojis.";

        campoEmail.focus();

        return;
    }

    const cpfFoiMantido = cpf === cpfOriginal;

    if (!cpfFoiMantido && !validarCPF(cpf)) {

        erroEdicao.textContent =
            "O novo CPF informado não é válido. Confira os números digitados.";

        campoCPF.focus();

        return;
    }

    if (telefone.length !== 10 && telefone.length !== 11) {

        erroEdicao.textContent =
            "Informe um telefone com DDD e número válido.";

        campoTelefone.focus();

        return;
    }

    const usuarios = carregarUsuarios();

    const emailAntigo = usuarioAtual.email;

    const emailAntigoNormalizado = emailAntigo.toLowerCase();

    const emailEmUso = usuarios.some(usuario =>

        usuario.email &&
        usuario.email.toLowerCase() === email &&
        usuario.email.toLowerCase() !== emailAntigoNormalizado
    );

    if (emailEmUso) {

        erroEdicao.textContent =
            "Este e-mail já está cadastrado em outra conta.";

        campoEmail.focus();

        return;
    }

    const cpfEmUso = usuarios.some(usuario =>

        usuario.email &&
        usuario.email.toLowerCase() !== emailAntigoNormalizado &&
        String(usuario.cpf || "").replace(/\D/g, "") === cpf
    );

    if (cpfEmUso) {

        erroEdicao.textContent =
            "Este CPF já está cadastrado em outra conta.";

        campoCPF.focus();

        return;
    }

    const indiceUsuario = usuarios.findIndex(usuario =>

        usuario.email &&
        usuario.email.toLowerCase() === emailAntigoNormalizado
    );

    if (indiceUsuario === -1) {

        erroEdicao.textContent =
            "Não foi possível localizar sua conta para atualizar os dados.";

        return;
    }

    usuarios[indiceUsuario] = {
        ...usuarios[indiceUsuario],
        nome,
        email,
        cpf: formatarCPF(cpf),
        telefone: formatarTelefone(telefone)
    };

    try {

        localStorage.setItem(
            "usuarios",
            JSON.stringify(usuarios)
        );

    } catch {

        erroEdicao.textContent =
            "Não foi possível salvar as alterações do perfil.";

        return;
    }

    if (email !== emailAntigoNormalizado) {

        sessionStorage.setItem("usuarioLogado", email);

        try {

            const ocorrencias = JSON.parse(
                localStorage.getItem("ocorrencias") || "[]"
            );

            if (Array.isArray(ocorrencias)) {

                ocorrencias.forEach(ocorrencia => {

                    if (
                        ocorrencia.usuarioEmail &&
                        ocorrencia.usuarioEmail.toLowerCase() ===
                            emailAntigoNormalizado
                    ) {

                        ocorrencia.usuarioEmail = email;
                    }
                });

                localStorage.setItem(
                    "ocorrencias",
                    JSON.stringify(ocorrencias)
                );
            }

        } catch {

            console.error(
                "Não foi possível atualizar as ocorrências."
            );
        }
    }

    carregarPerfil();

    fecharModal();

    alert("Perfil atualizado com sucesso!");
});

function obterRequisitosNovaSenha(valor) {

    return {

        tamanho:
            valor.length >= 8 &&
            valor.length <= 20,

        maiuscula:
            /[A-Z]/.test(valor),

        minuscula:
            /[a-z]/.test(valor),

        numero:
            /[0-9]/.test(valor),

        especial:
            /[^A-Za-z0-9\s]/.test(valor),

        espaco:
            valor.length > 0 &&
            !senhaContemCaracteresInvalidos(valor),

        confirmacao:
            valor.length > 0 &&
            valor === confirmarNovaSenha.value
    };
}

function atualizarRequisitosNovaSenha() {

    const requisitos = obterRequisitosNovaSenha(
        novaSenha.value
    );

    Object.entries(requisitos).forEach(([nome, valido]) => {

        const elemento = document.getElementById(
            `nova-requisito-${nome}`
        );

        if (elemento) {

            elemento.classList.toggle(
                "valido",
                valido
            );
        }
    });
}

function redefinirCamposSenha() {

    formAlterarSenha.reset();

    erroAlterarSenha.textContent = "";

    camposAlteracaoSenha.forEach(campo => {

        campo.type = "password";

        campo.removeAttribute("aria-invalid");
    });

    botoesAlternarSenha.forEach(botao => {

        botao.querySelector("img").src =
            "../img/olhofechado.png";

        botao.setAttribute(
            "aria-label",
            "Mostrar senha"
        );

        botao.title = "Mostrar senha";
    });

    atualizarRequisitosNovaSenha();
}

function abrirJanelaAlterarSenha() {

    if (!obterUsuarioAtual()) {

        window.location.href = "login.html";

        return;
    }

    redefinirCamposSenha();

    modalVerificacao.hidden = true;

    modalAlterarSenha.hidden = false;

    senhaAtual.focus();
}

function fecharJanelaAlterarSenha() {

    modalAlterarSenha.hidden = true;

    redefinirCamposSenha();

    modalVerificacao.hidden = false;

    botaoAlterarSenha.focus();
}

botaoAlterarSenha.addEventListener(
    "click",
    abrirJanelaAlterarSenha
);

fecharAlterarSenha.addEventListener(
    "click",
    fecharJanelaAlterarSenha
);

cancelarAlterarSenha.addEventListener(
    "click",
    fecharJanelaAlterarSenha
);

modalAlterarSenha.addEventListener("click", function (event) {

    if (event.target === modalAlterarSenha) {

        fecharJanelaAlterarSenha();
    }
});

document.addEventListener("keydown", function (event) {

    if (event.key !== "Escape") {
        return;
    }

    if (!modalAlterarSenha.hidden) {

        fecharJanelaAlterarSenha();

    } else if (!modalVerificacao.hidden) {

        fecharModal();
    }
});

camposAlteracaoSenha.forEach(campo => {

    campo.addEventListener("beforeinput", function (event) {

        if (
            event.data &&
            !event.isComposing &&
            senhaContemCaracteresInvalidos(event.data)
        ) {

            event.preventDefault();
        }
    });

    campo.addEventListener("input", function (event) {

        if (event.isComposing) {
            return;
        }

        const valorAnterior = this.value;

        const posicao = this.selectionStart;

        const valorFiltrado = filtrarCaracteresSenha(
            valorAnterior
        );

        if (valorAnterior !== valorFiltrado) {

            const novaPosicao = filtrarCaracteresSenha(
                valorAnterior.slice(0, posicao)
            ).length;

            this.value = valorFiltrado;

            this.setSelectionRange(
                novaPosicao,
                novaPosicao
            );
        }

        this.removeAttribute("aria-invalid");

        erroAlterarSenha.textContent = "";

        atualizarRequisitosNovaSenha();
    });

    campo.addEventListener("compositionend", function () {

        this.value = filtrarCaracteresSenha(this.value);

        this.removeAttribute("aria-invalid");

        erroAlterarSenha.textContent = "";

        atualizarRequisitosNovaSenha();
    });
});

botoesAlternarSenha.forEach(botao => {

    botao.addEventListener("click", function () {

        const campo = document.getElementById(
            this.dataset.campo
        );

        const imagem = this.querySelector("img");

        const mostrar = campo.type === "password";

        campo.type = mostrar
            ? "text"
            : "password";

        imagem.src = mostrar
            ? "../img/olhoaberto.png"
            : "../img/olhofechado.png";

        const rotulo = mostrar
            ? "Ocultar senha"
            : "Mostrar senha";

        this.setAttribute(
            "aria-label",
            rotulo
        );

        this.title = rotulo;
    });
});

function apresentarErroSenha(mensagem, campo) {

    erroAlterarSenha.textContent = mensagem;

    if (campo) {

        campo.setAttribute("aria-invalid", "true");

        campo.focus();
    }
}

formAlterarSenha.addEventListener("submit", function (event) {

    event.preventDefault();

    erroAlterarSenha.textContent = "";

    camposAlteracaoSenha.forEach(campo => {

        campo.removeAttribute("aria-invalid");
    });

    const usuarioAtual = obterUsuarioAtual();

    if (!usuarioAtual) {

        alert("Não foi possível localizar sua conta.");

        window.location.href = "login.html";

        return;
    }

    if (senhaAtual.value !== usuarioAtual.senha) {

        apresentarErroSenha(
            "A senha atual está incorreta.",
            senhaAtual
        );

        return;
    }

    const requisitos = obterRequisitosNovaSenha(
        novaSenha.value
    );

    const senhaValida =
        requisitos.tamanho &&
        requisitos.maiuscula &&
        requisitos.minuscula &&
        requisitos.numero &&
        requisitos.especial &&
        requisitos.espaco;

    if (!senhaValida) {

        apresentarErroSenha(
            "A nova senha não atende a todos os requisitos.",
            novaSenha
        );

        return;
    }

    if (novaSenha.value === usuarioAtual.senha) {

        apresentarErroSenha(
            "A nova senha deve ser diferente da senha atual.",
            novaSenha
        );

        return;
    }

    if (!requisitos.confirmacao) {

        apresentarErroSenha(
            "As novas senhas não coincidem.",
            confirmarNovaSenha
        );

        return;
    }

    const usuarios = carregarUsuarios();

    const indiceUsuario = usuarios.findIndex(usuario =>

        usuario.email &&
        usuario.email.toLowerCase() ===
            usuarioAtual.email.toLowerCase()
    );

    if (indiceUsuario === -1) {

        apresentarErroSenha(
            "Não foi possível atualizar sua senha."
        );

        return;
    }

    usuarios[indiceUsuario] = {
        ...usuarios[indiceUsuario],
        senha: novaSenha.value
    };

    try {

        localStorage.setItem(
            "usuarios",
            JSON.stringify(usuarios)
        );

    } catch {

        apresentarErroSenha(
            "Não foi possível salvar a nova senha."
        );

        return;
    }

    modalAlterarSenha.hidden = true;

    redefinirCamposSenha();

    fecharModal();

    carregarPerfil();

    alert("Senha alterada com sucesso!");
});

carregarPerfil();
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("#link-configuracoes-edicao, #link-configuracoes-perfil").forEach(link => link.addEventListener("click", () => {
        sessionStorage.setItem("paginaAnteriorConfiguracoes", window.location.href);
    }));
});
