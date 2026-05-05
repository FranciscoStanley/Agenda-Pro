# API de Login - Django JWT

Este endpoint permite autenticação de usuários via JWT, seguindo boas práticas, Clean Architecture e SOLID.

## Endpoint

```
POST /api/login/
```

### Parâmetros (JSON)
- `username`: string (obrigatório)
- `password`: string (obrigatório)

### Exemplo de requisição
```json
{
  "username": "seu_usuario",
  "password": "sua_senha"
}
```

### Respostas
- **200 OK**
  ```json
  {
    "token": "<jwt_token>"
  }
  ```
- **401 Unauthorized**
  ```json
  {
    "error": "Credenciais inválidas"
  }
  ```
- **400 Bad Request**
  - Erros de validação dos campos.

## Observações
- O token JWT retornado deve ser enviado no header `Authorization: Bearer <token>` para acessar rotas protegidas.
- O endpoint utiliza camadas de domínio, usecase, service e repository para garantir separação de responsabilidades.

---

Se precisar de exemplos de uso com React ou testes automatizados, solicite abaixo.