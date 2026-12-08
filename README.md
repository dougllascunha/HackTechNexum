# Tributo IA

Assistente com IA para ajudar cidadãos e pequenos empreendedores (escopo inicial: Distrito Federal) a entender notificações tributárias e saber os próximos passos com base em fontes oficiais.

## Estrutura do repositório
- `backend/`: servidor Python (FastAPI), chamadas de IA, leitura de fontes oficiais e prompts.
- `app/`: aplicativo em js (css, html).
- `documentos/`: documentos fictícios para testes (PNG e PDF) — nunca usar dados reais.

## Executar frontend e backend juntos

1. Crie um ambiente virtual e instale as dependências:
   ```powershell
   py -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
   ```
2. Copie `.env.example` para `.env` e preencha `GEMINI_API_KEY` com uma chave válida do Google AI Studio. Não coloque essa chave no frontend.
   ```powershell
   Copy-Item .env.example .env
   ```
3. Na raiz do projeto, inicie o servidor:
   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn servidor:app --app-dir backend --reload
   ```
4. Abra `http://127.0.0.1:8000`. A tela de documento envia PDF, PNG, JPG ou WEBP para o endpoint `/analisar`; o limite é 5 MB. O endpoint `/saude` confirma que o backend está no ar.

O chat ainda usa respostas de demonstração: o backend atual não possui uma rota de conversa.
