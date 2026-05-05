# Projeto Django + React

## Indice

- [Visao Geral](#visao-geral)
- [Tecnologias Usadas](#tecnologias-usadas)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Como Rodar o Projeto](#como-rodar-o-projeto)
- [Configuracao](#configuracao)
- [Funcionalidades](#funcionalidades)
- [Documentacao](#documentacao)

<a id="visao-geral"></a>
## Visao Geral

Este projeto é uma aplicação fullstack com backend em Django (REST, JWT, RBAC, Kanban, Agenda, Usuários) e frontend em React (dashboard, darkmode, Kanban, Agenda estilo Outlook, gestão de usuários, configurações).

<a id="tecnologias-usadas"></a>
## Tecnologias Usadas

### Backend

- Python 3
- Django 6
- Django REST Framework
- Simple JWT para autenticação baseada em token JWT
- django-cors-headers para política de CORS
- drf-spectacular para geração de schema OpenAPI
- drf-yasg para documentação auxiliar de API
- Pillow para suporte a manipulação de imagens
- SQLite como banco padrão atual

### Frontend

- React 19
- React Router DOM
- React Scripts
- React Toastify para notificações
- FullCalendar com plugins:
- `@fullcalendar/react`
- `@fullcalendar/daygrid`
- `@fullcalendar/timegrid`
- `@fullcalendar/interaction`

### Infraestrutura e Execucao

- Docker
- Docker Compose
- Nginx no container do frontend para servir a SPA em produção de container
- Variáveis de ambiente para configuração de frontend e backend

### Arquitetura e Organizacao

- Backend organizado em camadas com `core`, `infrastructure` e app `users`
- API REST para autenticação, usuários, agenda e kanban
- Frontend em dashboard React com contexto de autenticação e páginas modulares

<a id="estrutura-de-pastas"></a>
## Estrutura de Pastas

- `backend/` — API Django, domínio, infraestrutura, app principal e dependências Python.
- `frontend/` — Aplicação React e assets de interface.
- `docs/` — Documentação técnica e operacional.
- `docker-compose.yml` — Subida integrada de frontend e backend com Docker Compose.

<a id="como-rodar-o-projeto"></a>
## Como Rodar o Projeto

### Opção 1: Docker Compose

Na raiz do projeto:

```bash
docker compose up --build
```

Endereços:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000`
- Swagger: `http://localhost:8000/swagger/`
- Redoc: `http://localhost:8000/redoc/`

### Opção 2: Ambiente local

#### Backend (Django)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # ou venv\Scripts\activate no Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

#### Frontend (React)

```bash
cd frontend
npm install
npm start
```

Acesse o frontend em http://localhost:3000 e o backend em http://localhost:8000.

<a id="configuracao"></a>
## Configuracao

### Frontend

O frontend usa a variável `REACT_APP_API_BASE_URL` para definir a base da API.

- Valor padrão em desenvolvimento: `http://localhost:8000`
- No Docker Compose, essa variável já é definida no build do frontend

### Backend

O backend aceita configuração por variáveis de ambiente `DJANGO_*`, incluindo:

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

<a id="funcionalidades"></a>
## Funcionalidades

- Login JWT
- RBAC (controle de permissões)
- Kanban (tarefas)
- Agenda (eventos estilo Outlook)
- Gestão de usuários
- Darkmode global
- Configurações de usuário

<a id="documentacao"></a>
## Documentacao
Veja a pasta `docs/` para:

- Manual de uso
- Arquitetura
- APIs
- Docker Compose e execução

---

> Projeto preparado para execução local e via Docker Compose.

## Contato

Para contato sobre o projeto:

- Email: franciscothestanley@gmail.com
