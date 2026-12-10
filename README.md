# API Biblioteca

API desenvolvida em Node.js para gerenciamento de uma biblioteca.

O projeto permite cadastrar, consultar, editar e excluir informações de autores, livros, gêneros, usuários e empréstimos.

## Tecnologias utilizadas

- Node.js
- Express
- MySQL
- JavaScript

## Estrutura do projeto

    projeto/
    ├── config/
    │   └── database.js
    ├── controllers/
    │   ├── autoresController.js
    │   ├── livrosController.js
    │   ├── emprestimosController.js
    │   ├── generosController.js
    │   └── usuariosController.js
    ├── models/
    │   ├── autoresModel.js
    │   ├── livrosModel.js
    │   ├── emprestimosModel.js
    │   ├── generosModel.js
    │   └── usuariosModel.js
    ├── routes/
    │   ├── autoresRoute.js
    │   ├── livrosRoute.js
    │   ├── emprestimosRoute.js
    │   ├── generosRoute.js
    │   └── usuariosRoute.js
    └── server.js

## Funcionalidades

### Autores

- Listar autores
- Buscar autor por ID
- Criar autor
- Editar autor
- Excluir autor
- Buscar livros de um autor

### Livros

- Listar livros
- Buscar livro por ID
- Criar livro
- Editar livro
- Excluir livro
- Buscar empréstimos de um livro

### Empréstimos

- Listar empréstimos
- Buscar empréstimo por ID
- Criar empréstimo
- Editar empréstimo
- Excluir empréstimo

### Gêneros

- Listar gêneros
- Buscar gênero por ID
- Criar gênero
- Editar gênero
- Excluir gênero

### Usuários

- Listar usuários
- Buscar usuário por ID
- Criar usuário
- Editar usuário
- Excluir usuário

## Autenticação (JWT)

O login devolve um token, que precisa ir no header de todas as outras rotas:

    Authorization: Bearer <token>

- `middleware/autenticacaoMiddleware.js`: confere o token e coloca `req.usuario` (id e tipo)
- `middleware/autorizacaoMiddleware.js`: libera a rota só para os tipos permitidos, ex: `autorizacao("admin")`

Admin de teste (vem no script do banco): `admin@email.com` / `admin123`

## Rotas principais

Acesso: **público** = sem token, **logado** = qualquer usuário com token, **admin** = só admin

| Método | Rota | Função | Acesso |
| :-- | :-- | :-- | :-- |
| POST | `/auth/cadastrar` | Cria conta de usuário | público |
| POST | `/auth/login` | Faz login e devolve o token | público |
| GET | `/autores` | Lista autores | logado |
| GET | `/autores/:id` | Busca autor | logado |
| GET | `/autores/:id/livros` | Busca livros do autor | logado |
| POST | `/autores` | Cria autor | admin |
| PUT | `/autores/:id` | Edita autor | admin |
| DELETE | `/autores/:id` | Exclui autor | admin |
| GET | `/livros` | Lista livros | logado |
| GET | `/livros/:id` | Busca livro | logado |
| GET | `/livros/:id/emprestimos` | Busca empréstimos do livro | admin |
| POST | `/livros` | Cria livro | admin |
| PUT | `/livros/:id` | Edita livro | admin |
| DELETE | `/livros/:id` | Exclui livro | admin |
| GET | `/emprestimos` | Lista empréstimos (admin vê todos, usuário só os dele) | logado |
| GET | `/emprestimos/:id` | Busca empréstimo (só o dono ou admin) | logado |
| POST | `/emprestimos` | Cria empréstimo para o usuário logado | logado |
| DELETE | `/emprestimos/:id` | Devolve/exclui empréstimo (só o dono ou admin) | logado |
| PUT | `/emprestimos/:id` | Edita empréstimo | admin |
| GET | `/generos` | Lista gêneros | logado |
| GET | `/generos/:id` | Busca gênero | logado |
| POST | `/generos` | Cria gênero | admin |
| PUT | `/generos/:id` | Edita gênero | admin |
| DELETE | `/generos/:id` | Exclui gênero | admin |
| GET | `/usuarios` | Lista usuários | admin |
| GET | `/usuarios/:id` | Busca usuário | admin |
| PUT | `/usuarios/:id` | Edita usuário | admin |
| DELETE | `/usuarios/:id` | Exclui usuário | admin |

## Frontend

Fica em `frontend/pages`. Abra o `login.html` com o Live Server com a API rodando na porta 3000.
Usuário comum vai para o início e os empréstimos, admin vai para o painel de autores, livros e gêneros.

## Como executar

1. Instale as dependências:

    npm install

2. Rode o script `config/sql biblioteca.txt` no MySQL

3. Configure a conexão com o banco de dados no arquivo:

    .env.example (preencha e renomeie para .env, os comandos para gerar a CRYPTO_KEY e o JWT_SECRET estão nele)

4. Inicie o servidor:

    node server.js

A API estará disponível localmente para receber as requisições.

## Organização

O projeto utiliza uma separação entre:

- **Routes:** definem as rotas da API.
- **Controllers:** recebem as requisições e retornam as respostas.
- **Models:** realizam as operações no banco de dados.
- **Config:** contém a configuração da conexão com o MySQL.