# Atelier Capilar — projeto demonstrativo

Site responsivo para salão/estúdio de beleza capilar, com formulário de agendamento e contato gravados em PostgreSQL.

## Rodar localmente
1. Instale Node.js 20+ e PostgreSQL.
2. Crie um banco chamado `atelier_capilar`.
3. Copie `.env.example` para `.env` e configure `DATABASE_URL` e `ADMIN_KEY`.
4. Execute `npm install` e `npm start`.
5. Acesse http://localhost:3000.

As tabelas são criadas automaticamente na primeira inicialização.

## Publicar no GitHub e Render
1. Envie todos os arquivos deste projeto para um repositório GitHub.
2. No Render, escolha **New → Blueprint** e conecte o repositório.
3. O `render.yaml` cria o serviço web e o PostgreSQL, configurando `DATABASE_URL`.
4. Aguarde o deploy e abra o endereço gerado.

> Observação: o plano gratuito e a disponibilidade do PostgreSQL no Render podem mudar. Se o plano escolhido não oferecer banco gratuito, crie um PostgreSQL no Render ou use um provedor PostgreSQL externo e configure `DATABASE_URL`.

## API
- `GET /api/health` — status do servidor e banco.
- `POST /api/appointments` — salva um pedido de agendamento.
- `POST /api/messages` — salva uma mensagem.
- `GET /api/admin/appointments` — lista os últimos 100 agendamentos; exige header `x-admin-key` igual à variável secreta `ADMIN_KEY`.

Este é um projeto de portfólio/demo. Antes de usar comercialmente, configure política de privacidade, consentimento, proteção contra spam/rate limiting, backups e autenticação administrativa robusta.
