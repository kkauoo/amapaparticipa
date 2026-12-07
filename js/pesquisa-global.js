(function () {
    const destino = new URL(
        "../paginas/resultados-pesquisa.html",
        document.currentScript.src
    );

    function iniciar() {
        const botoes = document.querySelectorAll(
            "#botao-pesquisa, #botao-busca-topo, [data-pesquisa-global]"
        );

        if (!botoes.length) {
            return;
        }

        const modal = document.createElement("dialog");

        modal.className = "pesquisa-global-modal";

        modal.setAttribute(
            "aria-labelledby",
            "titulo-pesquisa-global"
        );

        modal.innerHTML = `
            <h2 id="titulo-pesquisa-global">
                Pesquisa global
            </h2>

            <form>
                <label for="termo-pesquisa-global">
                    O que você procura?
                </label>

                <input
                    id="termo-pesquisa-global"
                    type="search"
                    placeholder="Pesquisar no Amapá Participa..."
                    required
                >

                <div class="pesquisa-global-acoes">
                    <button type="button">
                        Cancelar
                    </button>

                    <button type="submit">
                        Pesquisar
                    </button>
                </div>
            </form>
        `;

        document.body.appendChild(modal);

        const campo = modal.querySelector("input");

        let acionador;

        botoes.forEach(function (botao) {
            botao.setAttribute("aria-haspopup", "dialog");

            botao.addEventListener("click", function () {
                acionador = botao;

                campo.value = "";

                campo.setCustomValidity("");

                modal.showModal();

                campo.focus();
            });
        });

        campo.addEventListener("input", function () {
            campo.setCustomValidity("");
        });

        modal.querySelector('button[type="button"]')
            .addEventListener("click", function () {
                modal.close();
            });

        modal.addEventListener("close", function () {
            acionador?.focus();
        });

        modal.querySelector("form")
            .addEventListener("submit", function (event) {
                event.preventDefault();

                const termo = campo.value.trim();

                if (!termo) {
                    campo.setCustomValidity(
                        "Informe um termo para pesquisar."
                    );

                    campo.reportValidity();

                    return;
                }

                const url = new URL(destino);

                url.searchParams.set("q", termo);

                modal.close();

                window.location.href = url.href;
            });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar);
    } else {
        iniciar();
    }
})();