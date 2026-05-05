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
manage.py
app_django/
├── __init__.py
├── asgi.py
├── settings.py
├── urls.py
├── wsgi.py
```


### Descrição dos Arquivos

- **manage.py**
  - Utilitário de linha de comando do Django para tarefas administrativas, como rodar o servidor, aplicar migrações, criar apps, entre outros. Deve ser executado a partir da raiz do projeto.

- **__init__.py**
  - Torna o diretório `app_django` um pacote Python. Geralmente está vazio, mas pode ser usado para inicializações do pacote.

- **asgi.py**
  - Configuração para o servidor ASGI (Asynchronous Server Gateway Interface). Permite que o Django rode aplicações assíncronas e serve como ponto de entrada para servidores ASGI.

- **settings.py**
  - Arquivo principal de configuração do projeto. Define banco de dados, apps instalados, middlewares, configurações de internacionalização, arquivos estáticos, etc.

- **urls.py**
  - Define o roteamento de URLs do projeto. Aqui você mapeia quais URLs chamam quais views.

- **wsgi.py**
  - Configuração para o servidor WSGI (Web Server Gateway Interface). Serve como ponto de entrada para servidores WSGI, como Gunicorn ou uWSGI, em produção.

---
