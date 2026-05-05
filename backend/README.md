# Backend Django

Este diretório contém o backend da aplicação, incluindo Django, apps de negócio, camadas de domínio, infraestrutura, dependências Python e configuração do projeto.

## Como rodar

### Localmente

```bash
cd backend
python -m venv venv
source venv/bin/activate  # ou venv\Scripts\activate no Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Via Docker Compose

Execute a partir da raiz do projeto:

```bash
docker compose up --build backend
```

## Configuração por ambiente

O backend aceita as seguintes variáveis principais:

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

## Endpoints auxiliares

- Swagger: `http://localhost:8000/swagger/`
- Redoc: `http://localhost:8000/redoc/`
- Schema OpenAPI: `http://localhost:8000/api/schema/`

Veja a documentação principal na raiz do projeto e [docs/docker-compose.md](c:\Users\Stanley\Downloads\django\docs\docker-compose.md).
