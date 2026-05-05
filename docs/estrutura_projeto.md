## Arquitetura do Django: MTV vs MVC

O Django utiliza a arquitetura MTV (Model-Template-View), que é semelhante ao padrão MVC (Model-View-Controller), mas com nomes e responsabilidades adaptadas:

- **Model (M)**: Responsável pela definição e manipulação dos dados, assim como no MVC.
- **Template (T)**: Responsável pela apresentação (interface com o usuário), equivalente à View do MVC.
- **View (V)**: Contém a lógica de controle, processa requisições e retorna respostas, equivalente ao Controller do MVC.

**Resumo da correspondência:**

| MTV (Django) | MVC (tradicional) |
|--------------|-------------------|
| Model        | Model             |
| Template     | View              |
| View         | Controller        |

No Django, a "View" é responsável por receber a requisição, processar dados (usando Models) e retornar uma resposta (geralmente renderizando um Template). Já o "Template" é apenas a camada de apresentação.

---
# Estrutura dos Arquivos do Projeto Django

Este documento explica a função de cada arquivo principal do seu projeto Django.


## Estrutura

```
django/
├── backend/
│   ├── app_django/
│   ├── core/
│   ├── infrastructure/
│   ├── users/
│   ├── manage.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── docs/
└── docker-compose.yml
```


### Descrição dos Arquivos Principais

- **backend/manage.py**
  - Utilitário de linha de comando do Django para tarefas administrativas, como rodar o servidor, aplicar migrações e criar superusuários.

- **backend/app_django/**
  - Configuração principal do projeto Django, incluindo `settings.py`, `urls.py`, `wsgi.py` e `asgi.py`.

- **backend/users/**
  - App principal com autenticação, gestão de usuários, agenda, kanban, serializers, views e rotas da API.

- **backend/core/**
  - Regras de domínio e contratos de negócio.

- **backend/infrastructure/**
  - Implementações concretas de infraestrutura, como repositórios ORM.

- **frontend/src/**
  - Código da interface React, incluindo páginas, contexto de autenticação, serviços e estilos globais.

- **docker-compose.yml**
  - Orquestra a subida conjunta do backend Django e do frontend React publicado por Nginx.

---
