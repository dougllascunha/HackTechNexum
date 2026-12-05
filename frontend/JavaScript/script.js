console.log("JavaScript carregado com sucesso!");

const botao = document.getElementById("teste-js");
const mensagem = document.getElementById("mensagem");

botao.addEventListener("click", () => {
    mensagem.innerHTML = "✅ JavaScript está funcionando!";
    mensagem.style.color = "lime";
    mensagem.style.fontWeight = "bold";

    alert("Tributo IA - Teste realizado com sucesso!");
});

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("../PWA/sw.js")
            .then(() => console.log("PWA registrado com sucesso"))
            .catch(error => console.error("Erro:", error));
    });
}