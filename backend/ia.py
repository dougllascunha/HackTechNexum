from dotenv import load_dotenv
load_dotenv()  # precisa vir antes de criar o client

from google import genai
from google.genai import types
from pydantic import BaseModel, ValidationError

from fontes import FONTES
from prompts import PROMPT_EXTRACAO, PROMPT_EXPLICACAO

client = genai.Client()          # lê GEMINI_API_KEY do ambiente
MODELO = "gemini-3.8-flash"      # confirme o nome no AI Studio


class ErroAnalise(Exception):
    """Mensagem já escrita em linguagem simples para o cidadão."""


class Extracao(BaseModel):
    legivel: bool
    tipo: str | None = None
    valor: float | None = None
    prazo: str | None = None


class Explicacao(BaseModel):
    tem_resposta: bool
    resumo: str = ""
    proximos_passos: list[str] = []
    documentos_necessarios: list[str] = []
    fontes_usadas: list[str] = []


def _config(instrucao: str, limite: int) -> types.GenerateContentConfig:
    return types.GenerateContentConfig(
        system_instruction=instrucao,
        response_mime_type="application/json",
        max_output_tokens=limite,
        temperature=0.2,
    )


async def extrair(conteudo: bytes, content_type: str) -> Extracao:
    try:
        resp = await client.aio.models.generate_content(
            model=MODELO,
            contents=[
                types.Part.from_bytes(data=conteudo, mime_type=content_type),
                "Extraia os dados deste documento.",
            ],
            config=_config(PROMPT_EXTRACAO, 500),
        )
        return Extracao.model_validate_json(resp.text)
    except (ValidationError, ValueError, TypeError):
        raise ErroAnalise("Não consegui ler o documento. Tente enviar outra foto, mais nítida.")
    except Exception as e:
        print("ERRO GEMINI (extrair):", repr(e))
        raise ErroAnalise("O serviço está indisponível agora. Tente de novo em alguns minutos.")


async def explicar(dados: Extracao) -> Explicacao:
    trechos = "\n\n".join(f"[{f['id']}] {f['titulo']}\n{f['texto']}" for f in FONTES)
    pedido = (f"Dados do documento: {dados.model_dump_json()}\n\n"
              f"Trechos oficiais:\n{trechos}")
    try:
        resp = await client.aio.models.generate_content(
            model=MODELO,
            contents=pedido,
            config=_config(PROMPT_EXPLICACAO, 1500),
        )
        return Explicacao.model_validate_json(resp.text)
    except (ValidationError, ValueError, TypeError):
        raise ErroAnalise("Não consegui montar a explicação. Tente novamente.")
    except Exception as e:
        print("ERRO GEMINI (explicar):", repr(e))
        raise ErroAnalise("O serviço está indisponível agora. Tente de novo em alguns minutos.")