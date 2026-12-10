# MyMo - Gerenciamento Financeiro

Projeto final da disciplina de **Programação Full Stack**.

## Integrantes

- Leandro La Roque
- Rafaela Guimarães

## Sobre o projeto

O **MyMo** é uma plataforma web de gerenciamento financeiro pessoal. Com ela, o usuário cadastra suas contas bancárias, registra receitas e despesas, acompanha a situação financeira em um dashboard com gráficos e define um planejamento mensal com teto de gastos e meta de economia.

A aplicação é composta por um **frontend em React**, que consome uma **API REST em Django** de forma assíncrona, com autenticação via **JWT** e dados armazenados em um banco **PostgreSQL**.

## Tecnologias utilizadas

### Frontend
- [React](https://react.dev/) com [Vite](https://vitejs.dev/)
- [React Router](https://reactrouter.com/) para navegação e rotas protegidas
- [Axios](https://axios-http.com/) para as requisições à API
- [Recharts](https://recharts.org/) para os gráficos

### Backend
- [Python](https://www.python.org/) e [Django](https://www.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/) para a API REST
- [Simple JWT](https://django-rest-framework-simplejwt.readthedocs.io/) para autenticação com tokens JWT
- [drf-spectacular](https://drf-spectacular.readthedocs.io/) para a documentação da API (Swagger)

### Banco de dados
- [PostgreSQL](https://www.postgresql.org/)

## Funcionalidades

- **Autenticação:** cadastro e login de usuários com JWT, renovação automática do token e rotas protegidas no frontend.
- **Contas:** cadastro, consulta, edição e exclusão de contas (corrente, poupança ou investimento), com banco, agência, número, saldo e limite.
- **Transações:** cadastro, consulta, edição e exclusão de receitas e despesas. O saldo da conta é atualizado automaticamente a cada operação.
- **Filtros:** busca de transações por tipo, mês, ano e categoria.
- **Dashboard:** cards com saldo total, receitas e despesas, gráfico comparativo de receitas x despesas e as últimas transações.
- **Planejamento financeiro:** configuração de renda mensal, renda extra, dia de pagamento, teto de gastos e meta de economia, com resumo mensal que alerta quando o teto é excedido e comemora quando a meta é atingida.
- **Integração Externa (Open Finance):** conexão com instituições financeiras para importação automática de dados bancários.

## Integração Externa

O MyMo conta com integração com a API da **[Pluggy](https://pluggy.ai/)**, uma plataforma de Open Finance. Através do ambiente de testes (Sandbox) da Pluggy, a aplicação permite conectar contas bancárias reais de forma segura, facilitando a importação e o gerenciamento de transações financeiras de diferentes instituições diretamente no sistema.

## Estrutura do repositório

MyMo_API_FullStack/
├── MyMo/
│ ├── backend/ # api django (apps: usuarios, contas, transacoes, financeiro)
│ └── frontend/ # aplicação react (vite)
└── README.md


## Como executar localmente

### Pré-requisitos

- [Python](https://www.python.org/downloads/) 3.10 ou superior
- [Node.js](https://nodejs.org/) 18 ou superior
- [PostgreSQL](https://www.postgresql.org/download/) instalado e em execução
- [Git](https://git-scm.com/)

### 1. Clonar o repositório

```bash
git clone https://github.com/rafaeladnguimaraes/MyMo_API_FullStack.git
cd MyMo_API_FullStack

2. Banco de dados

Crie um banco vazio no PostgreSQL:

CREATE DATABASE mymo;

3. Backend

cd MyMo/backend

# cria e ativa o ambiente virtual
python -m venv venv
source venv/bin/activate        # linux/mac
venv\Scripts\activate           # windows

# instala as dependências
pip install -r requirements.txt

Crie o arquivo .env na pasta MyMo/backend com as variáveis abaixo, ajustando os valores para o seu ambiente:

SECRET_KEY=troque-por-uma-chave-secreta
DEBUG=True
DB_NAME=mymo
DB_USER=postgres
DB_PASSWORD=sua-senha
DB_HOST=localhost
DB_PORT=5432

Aplique as migrações e inicie o servidor:

# cria as tabelas no banco
python manage.py migrate

# opcional: cria um usuário administrador
python manage.py createsuperuser

# inicia a api em http://localhost:8000
python manage.py runserver

A documentação interativa da API (Swagger) fica disponível em http://localhost:8000/api/docs/.

4. Frontend

Em outro terminal:

cd MyMo/frontend

# instala as dependências
npm install

Crie o arquivo .env na pasta MyMo/frontend:

VITE_API_URL=http://localhost:8000/api

Inicie a aplicação:

# inicia o frontend em http://localhost:5173
npm run dev

Acesse http://localhost:5173, crie uma conta na tela de cadastro e comece a usar.

Principais endpoints da API

Método	Rota	Descrição
POST	/api/auth/registro/	Cadastro de usuário
POST	/api/auth/login/	Login (retorna access e refresh token)
POST	/api/auth/refresh/	Renovação do access token
GET	/api/usuarios/me/	Dados do usuário logado
GET, POST	/api/contas/	Lista e cria contas
GET, PUT, PATCH, DELETE	/api/contas/{id}/	Consulta, edita e exclui uma conta
GET, POST	
/api/transacoes/
Lista (com filtros) e cria transações
GET, PUT, PATCH, DELETE	/api/transacoes/{id}/	Consulta, edita e exclui uma transação
GET, PUT	/api/financeiro/	Dados de planejamento financeiro
GET	/api/financeiro/resumo/	Resumo do mês (?mes=12&ano=2026)

As rotas de contas, transações e financeiro exigem o header Authorization: Bearer <access_token>.

Filtros disponíveis em /api/transacoes/: tipo (RECEITA ou DESPESA), categoria, mes e ano.

Deploy

Frontend: https://mymo-api-fullstack.pages.dev/login

Backend: A preencher após o deploy
