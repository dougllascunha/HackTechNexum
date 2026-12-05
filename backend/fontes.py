import json
from pathlib import Path

PASTA = Path(__file__).parent / "fontes"


def carregar_fontes():
    indice = json.loads((PASTA / "fontes.json").read_text(encoding="utf-8"))
    for f in indice:
        f["texto"] = (PASTA / f["arquivo"]).read_text(encoding="utf-8")
    return indice


FONTES = carregar_fontes()
print(f"{len(FONTES)} fontes carregadas")