# Docker Compose

## O que foi preparado

- `docker-compose.yml` na raiz do projeto
- `backend/Dockerfile` para a API Django
- `frontend/Dockerfile` com build React e entrega via Nginx
- `frontend/nginx.conf` com fallback para SPA
- `backend/.dockerignore` e `frontend/.dockerignore`
- frontend configurado para usar `REACT_APP_API_BASE_URL`
- backend configurado para receber variáveis `DJANGO_*`

## Como subir

Na raiz do projeto:

```bash
docker compose up --build
```

Para subir em segundo plano:

```bash
docker compose up --build -d
```

Para parar os containers:

```bash
docker compose down
```

## Endereços

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000`
- Swagger: `http://localhost:8000/swagger/`
- Redoc: `http://localhost:8000/redoc/`

## Persistência

O banco SQLite fica persistido no volume nomeado `backend_data`.

## Mapeamento de portas

No `docker-compose.yml`, o formato é `HOST:CONTAINER`.

- `8000:8000` no backend significa API acessível em `http://localhost:8000`
- `3000:80` no frontend significa interface acessível em `http://localhost:3000`

O frontend usa Nginx internamente na porta `80`, mas externamente continua exposto na porta `3000`.

## Variáveis usadas no backend

- `DJANGO_DEBUG`
- `DJANGO_SECRET_KEY`
- `DJANGO_ALLOWED_HOSTS`
- `DJANGO_CORS_ALLOWED_ORIGINS`
- `DJANGO_CSRF_TRUSTED_ORIGINS`
- `DJANGO_DATABASE_ENGINE`
- `DJANGO_DATABASE_NAME`
- `DJANGO_DATABASE_USER`
- `DJANGO_DATABASE_PASSWORD`
- `DJANGO_DATABASE_HOST`
- `DJANGO_DATABASE_PORT`
- `DJANGO_CORS_ALLOW_ALL_ORIGINS`

## Observações

- O `docker-compose.yml` já sobe o backend com `migrate` automático antes do `runserver`.
- O frontend é publicado por Nginx em modo estático, sem depender de `npm start` em runtime.
- Para produção, troque `DJANGO_SECRET_KEY` e revise `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS` e CORS/CSRF.
- O frontend consome a API pela variável `REACT_APP_API_BASE_URL`, definida no build da imagem.
