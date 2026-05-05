# Backend Django

Este diretório deve conter todo o código do backend (Django, apps, core, infrastructure, manage.py, requirements.txt).

## Como rodar

```bash
cd backend
python -m venv venv
source venv/bin/activate  # ou venv\Scripts\activate no Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Veja a documentação principal na raiz do projeto.
