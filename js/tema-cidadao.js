(() => {
    const chave = "temaAmapaParticipa";
    function obterTema() { return localStorage.getItem(chave) === "escuro" ? "escuro" : "claro"; }
    function aplicar() {
        const tema = obterTema();
        document.documentElement.dataset.tema = tema;
        document.querySelectorAll(".configuracoes-tema").forEach(botao => {
            const ativo = botao.id === "tema-" + tema;
            botao.classList.toggle("ativo", ativo);
            botao.setAttribute("aria-pressed", String(ativo));
        });
    }
    aplicar();
    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".configuracoes-tema").forEach(botao => {
            botao.addEventListener("click", () => {
                localStorage.setItem(chave, botao.id === "tema-escuro" ? "escuro" : "claro");
                aplicar();
            });
        });
        aplicar();
    });
})();
