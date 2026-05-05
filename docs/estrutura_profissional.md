# Exemplo de Estrutura Profissional para Projetos Django

Esta estrutura segue princípios de Clean Architecture, SOLID e Clean Code, adaptados para Django.

## Estrutura de Pastas Sugerida

```
project_root/
├── manage.py
├── app_django/                # Configurações do projeto
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── core/                      # Domínio e regras de negócio
│   ├── domain/                # Entidades e lógica de domínio
│   │   └── ...
│   ├── usecases/              # Casos de uso (application services)
│   │   └── ...
│   ├── repositories/          # Interfaces de repositórios
│   │   └── ...
│   └── services/              # Serviços de domínio
│       └── ...
├── apps/                      # Apps Django (interface/presentation)
│   ├── users/
│   │   ├── models.py
│   │   ├── views.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   ├── admin.py
│   │   └── ...
│   └── ...
├── infrastructure/            # Implementações concretas (banco, APIs, etc)
│   ├── orm/
│   ├── external_apis/
│   └── ...
├── tests/                     # Testes automatizados
│   └── ...
├── requirements.txt
└── docs/
    └── estrutura_projeto.md
```

## Resumo das Camadas
- **core/domain**: Entidades e lógica de negócio pura, sem dependências do Django.
- **core/usecases**: Casos de uso, orquestram regras de negócio.
- **core/repositories**: Interfaces para persistência de dados.
- **core/services**: Serviços de domínio reutilizáveis.
- **infrastructure**: Implementações concretas de repositórios, integrações externas, etc.
- **apps**: Apps Django, views, serializers, urls, models (apenas como "anêmicos").
- **tests**: Testes unitários e de integração.

## Benefícios
- Separação clara de responsabilidades.
- Código mais testável e desacoplado.
- Facilita manutenção, evolução e aplicação de SOLID.

---

Adapte conforme a complexidade do seu projeto. Para projetos pequenos, parte dessa separação pode ser simplificada.