(() => {
  const API_URL = "http://127.0.0.1:8000";

  // Clonar remove eventos antigos (de demonstração) presos nestes elementos
  function limpar(id) {
    const velho = document.getElementById(id);
    const novo = velho.cloneNode(true);
    velho.replaceWith(novo);
    return novo;
  }

  const input = limpar("arquivo");
  const botao = limpar("analisar");
  const nome = document.getElementById("arquivo-selecionado");
  const statusEl = document.getElementById("status");
  const resultado = document.getElementById("resultado");
  const achados = document.getElementById("achados");

  input.value = "";
  botao.disabled = true;

  input.addEventListener("change", () => {
    const arq = input.files[0];
    botao.disabled = !arq;
    nome.textContent = arq ? arq.name : "Nenhum arquivo selecionado.";
    statusEl.textContent = arq ? "Pronto para analisar." : "Selecione um documento para começar.";
    resultado.hidden = true;
  });

  function item(titulo, valores) {
    const lista = [].concat(valores || []).filter(Boolean);
    if (!lista.length) return;
    const div = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = titulo;
    div.appendChild(dt);
    lista.forEach(v => {
      const dd = document.createElement("dd");
      if (v.link) {
        const a = document.createElement("a");
        a.href = v.link;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = v.orgao;
        dd.appendChild(a);
      } else {
        dd.textContent = v;
      }
      div.appendChild(dd);
    });
    achados.appendChild(div);
  }

  function mostrar(d) {
    achados.replaceChildren();
    item("Tipo", d.tipo);
    item("Valor", d.valor && String(d.valor));
    item("Prazo", d.prazo);
    if (!d.legivel || d.tem_resposta) item("Resumo", d.resumo);
    else item("Resumo", "Não encontrei uma fonte oficial para responder com segurança.");
    if (d.tem_resposta) {
      item("Próximos passos", d.proximos_passos);
      item("Documentos necessários", d.documentos_necessarios);
      item("Fontes", d.fontes);
    }
    item("Atenção", d.aviso);
    resultado.hidden = false;
  }

  botao.addEventListener("click", async () => {
    const form = new FormData();
    form.append("arquivo", input.files[0]);

    botao.disabled = true;
    resultado.hidden = true;
    statusEl.textContent = "Analisando...";

    try {
      const res = await fetch(`${API_URL}/analisar`, {
         method: "POST", 
         body: form });
      const json = await res.json().catch(() => ({}));
      console.log("JSON recebido da API:", json);


      if (!res.ok) throw new Error(json.detail || `Erro ${res.status} no servidor.`);

      mostrar(json);

      console.log("Função mostrar foi chamada");
    console.log("Área de resultado:", resultado);
    console.log("Área de achados:", achados);



      statusEl.textContent = "Análise concluída.";
    } catch (e) {
      statusEl.textContent = e instanceof TypeError
        ? "Não consegui conectar ao servidor. Ele está rodando?"
        : e.message;
    } finally {
      botao.disabled = false;
    }
  });
})();