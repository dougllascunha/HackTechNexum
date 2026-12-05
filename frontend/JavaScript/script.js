console.log("JavaScript carregado com sucesso!");

const botao = document.getElementById("teste-js");
const mensagem = document.getElementById("mensagem");

botao.addEventListener("click", () => {
    mensagem.innerHTML = "✅ JavaScript está funcionando!";
    mensagem.style.color = "lime";
    mensagem.style.fontWeight = "bold";

    alert("Tributo IA - Teste realizado com sucesso!");
});