# Como visualizar a documentação da API Django usando Swagger Editor externo

Como a interface Swagger embutida não está disponível no Django 6.x, siga estes passos para visualizar e testar sua API:

## 1. Gere o schema OpenAPI

Acesse no navegador:

    http://localhost:8000/api/schema/

Você verá um JSON com a especificação da sua API.

## 2. Copie o conteúdo do JSON

Selecione todo o conteúdo da página e copie (Ctrl+C).

## 3. Acesse o Swagger Editor online

Abra: https://editor.swagger.io/

## 4. Importe o schema

- Apague o conteúdo do painel à esquerda (YAML).
- Clique em "File" > "Import File" ou cole o JSON copiado diretamente no painel (Ctrl+V).
- O Swagger Editor irá renderizar a documentação interativa da sua API.

## 5. Teste os endpoints

Você pode testar o login e outros endpoints diretamente pelo Swagger Editor, informando os parâmetros necessários.

---

Se precisar de exemplos de uso ou integração, peça aqui!