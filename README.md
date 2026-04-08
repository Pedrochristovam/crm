## CRM Omnichannel

Stack: Next.js (App Router) + Tailwind, Express + Prisma + Socket.io, PostgreSQL, Docker Compose.

### Rodando com Docker
```bash
docker compose up --build
```
Serviços:
- frontend: http://localhost:3000
- backend: http://localhost:4000
- postgres: localhost:5432 (user/pass: postgres)

### Rodando local
1) Backend
```bash
cd backend
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

2) Frontend
```bash
cd frontend
npm install
npm run dev
```

### Webhook simulado
POST http://localhost:4000/webhook/mensagem
```json
{
  "nome": "Novo Lead",
  "contato": "whatsapp:+551199999999",
  "mensagem": "Quero saber mais",
  "origem": "whatsapp"
}
```

### Endpoints principais
- GET /leads
- POST /leads
- GET /leads/:id
- PATCH /leads/:id/status
- GET /conversas
- GET /conversas/:leadId
- POST /mensagens
- POST /webhook/mensagem

### Tempo real
Socket.io em http://localhost:4000:
- Eventos emitidos: `lead:update`, `message:new`, `conversation:update`
- Salas: `lead:{leadId}` para mensagens do lead

### Notas
- Dados seedados com 5 leads e conversas iniciais.
- UI estilo WhatsApp Web: lista de leads à esquerda, chat à direita.
