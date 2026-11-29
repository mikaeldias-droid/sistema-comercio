# Sistema Web para Organização de Pequeno Comércio

Projeto Integrador desenvolvido para a disciplina de Projeto Integrador, do curso de Tecnologia em Sistemas para Internet — UESPI.

## Grupo

- Edinael de Carvalho Nunes
- Eliade Dias Pereira
- Juana Elen de Sousa e Silva
- Manoel Alves Vieira Junior
- Mikael Dias Plácido

## Sobre o projeto

Sistema para auxiliar pequenos comerciantes na gestão do dia a dia: cadastro de usuários, clientes e produtos, controle de estoque e registro de pedidos.

## Tecnologias utilizadas

- React
- Vite
- React Router DOM
- Axios
- JavaScript
- CSS

## Telas implementadas

- Login
- Usuários (CRUD)
- Produtos (CRUD)
- Estoque (CRUD)
- Clientes (CRUD)
- Pedidos (registro com itens e listagem)

## Organização do código

- `src/pages`: telas da aplicação
- `src/services`: camada de serviço, com uma instância base do Axios (`api.js`) e um serviço por recurso (autenticação, usuários, produtos, estoque, clientes e pedidos)
- `src/utils`: funções de validação

Cada tela trata os estados da requisição: validação antes do envio, carregamento (botão desabilitado durante o envio), sucesso e erro, com `try/catch/finally`.

## Como rodar o projeto

Para o funcionamento completo, é necessário rodar a API (backend) e o frontend ao mesmo tempo:

1. Iniciar a API. Na pasta `sistema-comercio-api`:

```bash
npm install
npm run dev
```

A API sobe em http://localhost:3000.

2. Iniciar o frontend. Na pasta deste projeto:

```bash
npm install
npm run dev
```

O frontend abre em http://localhost:5173 (ou outra porta indicada pelo Vite).

A URL da API pode ser alterada pela variável `VITE_API_URL` (veja o arquivo `.env.example`).

Login inicial: usuário `admin` e senha `123456` (criado automaticamente pela API).

## Gerenciamento do projeto

Trello: https://trello.com/b/kXcDqxvR/sistema-web-pequeno-comercio

## Repositórios

- Frontend: https://github.com/mikaeldias-droid/sistema-comercio
- Backend (API): https://github.com/mikaeldias-droid/sistema-comercio-api