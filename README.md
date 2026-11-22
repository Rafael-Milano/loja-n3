# Loja N3 — Node.js + MySQL + Redis (Docker, Compose e Kubernetes)

## Docker Compose
1. `copy .env.example .env` (Windows) e ajuste as senhas
2. `docker compose up -d --build`
3. Teste: http://localhost:3000/health e http://localhost:3000/produtos
4. Persistência: `docker compose down` e `docker compose up -d` (NÃO use `-v`)

## Kubernetes
1. `docker build -t loja-api:1.0 ./app`
2. Troque `n3-seunome` pelo seu namespace nos arquivos de `k8s/`
3. `kubectl apply -f k8s/`
4. Acesse: http://localhost:30080
5. Comandos de operação: veja `comandos.md`
