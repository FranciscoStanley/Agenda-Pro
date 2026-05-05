# Arquitetura do Projeto

## Visão Geral
- **Frontend:** React (SPA, Context API, FullCalendar, RBAC, darkmode)
- **Backend:** Django REST Framework, JWT, RBAC, Kanban, Agenda, Usuários
- **Padrão:** Clean Architecture (camadas: domain, repositories, services, usecases, infrastructure)

## Estrutura de Pastas

```
backend/
  app_django/         # Configuração principal do Django
  apps/
    users/            # App de usuários, agenda, kanban
  core/
    domain/           # Entidades de domínio
    repositories/     # Interfaces de repositórios
    services/         # Serviços de domínio
    usecases/         # Casos de uso
  infrastructure/
    orm/              # Implementações ORM
    external_apis/    # Integrações externas
  manage.py
  requirements.txt
frontend/
  src/
    components/
    context/
    pages/
    services/
  public/
  package.json
```

## Fluxo de Dados
- **Frontend:** Usuário interage → React faz requisições REST → Backend Django
- **Backend:** Recebe requisições → Autentica JWT → Aplica regras de negócio (usecases/services) → Persiste dados (repositories/ORM)

## Autenticação e Permissões
- JWT (5h expiração)
- RBAC: roles (admin, user, superuser)

## Principais Tecnologias
- Django 6, DRF, SimpleJWT, CORS
- React 19, FullCalendar, Context API

## Observações
- Separação clara entre frontend e backend
- Backend preparado para escalar e receber novos apps
- Frontend desacoplado, fácil de evoluir

---

> Para detalhes de endpoints e exemplos, veja a documentação de uso.
