from fastapi import FastAPI, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from fontes import FONTES
from ia import extrair, explicar, ErroAnalise

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

AVISO = "Informação orientativa. Confirme no órgão responsável."
TIPOS = {"application/pdf", "image/png", "image/jpeg", "image/webp"}
LIMITE = 5 * 1024 * 1024  # 5 MB


@app.get("/saude")
def saude():
    return {"status": "ok"}


@app.post("/analisar")
async def analisar(arquivo: UploadFile):
    if arquivo.content_type not in TIPOS:
        raise HTTPException(400, "Envie uma foto (PNG ou JPG) ou um PDF.")
    conteudo = await arquivo.read()
    if len(conteudo) > LIMITE:
        raise HTTPException(413, "O arquivo é grande demais. Envie um de até 5 MB.")

    try:
        dados = await extrair(conteudo, arquivo.content_type)
        if not dados.legivel or not dados.tipo:
            return {"legivel": False, "tem_resposta": False, "aviso": AVISO,
                    "resumo": "Não consegui ler ou reconhecer esse documento. "
                              "Tente uma foto mais nítida de uma notificação de tributo.",
                    "proximos_passos": [], "documentos_necessarios": [], "fontes": []}
        expl = await explicar(dados)
    except ErroAnalise as e:
        print(f"ERRO NA ANALISE: {repr(e)}")
        raise HTTPException(
            status_code=503,
            detail=str(e)
    )

    por_id = {f["id"]: f for f in FONTES}
    fontes = [{"id": i, "orgao": por_id[i]["orgao"], "link": por_id[i]["link"]}
              for i in expl.fontes_usadas if i in por_id]

    # sem fonte válida = sem resposta (regra da definição de pronto)
    if not fontes:
        expl.tem_resposta = False

    return {"legivel": True, "tipo": dados.tipo, "valor": dados.valor,
            "prazo": dados.prazo, "resumo": expl.resumo,
            "proximos_passos": expl.proximos_passos,
            "documentos_necessarios": expl.documentos_necessarios,
            "fontes": fontes, "tem_resposta": expl.tem_resposta, "aviso": AVISO}

