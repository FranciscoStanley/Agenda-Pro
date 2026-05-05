# Projeto Django + React

## Visão Geral

Este projeto é uma aplicação fullstack com backend em Django (REST, JWT, RBAC, Kanban, Agenda, Usuários) e frontend em React (dashboard, darkmode, Kanban, Agenda estilo Outlook, gestão de usuários, configurações).

## Estrutura de Pastas

- `backend/` — TODO: Todos os arquivos do backend devem ser movidos para cá.
- `frontend/` — Aplicação React (interface do usuário).
- `docs/` — Documentação técnica e de uso.
- `manage.py` — Script de gerenciamento Django.
- `requirements.txt` — Dependências do backend.

## Como rodar o projeto

### Backend (Django)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # ou venv\Scripts\activate no Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend (React)
```bash
cd frontend
npm install
npm start
```

Acesse o frontend em http://localhost:3000 e o backend em http://localhost:8000.

## Funcionalidades
- Login JWT
- RBAC (controle de permissões)
- Kanban (tarefas)
- Agenda (eventos estilo Outlook)
- Gestão de usuários
- Darkmode global
- Configurações de usuário

## Documentação
Veja a pasta `docs/` para:
- Manual de uso
- Arquitetura
- APIs

---

> Projeto pronto para deploy e publicação no GitHub público.
