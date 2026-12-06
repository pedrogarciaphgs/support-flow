# SupportFlow

Sistema full-stack de gerenciamento de chamados de suporte técnico (Help Desk), desenvolvido com foco em segurança, controle de acesso, organização e rastreabilidade das operações.

O SupportFlow simula um ambiente real de atendimento técnico, permitindo que usuários registrem solicitações, atendentes gerenciem chamados e administradores controlem os recursos do sistema.

**Versão:** 0.1.0

## Demonstração da aplicação

### Tela de login

Autenticação de usuários e controle de acesso ao sistema.

![Login](docs/screenshots/login.png)

### Dashboard

Visão geral dos chamados, indicadores de atendimento e atividades recentes.

![Dashboard](docs/screenshots/dashboard.png)

### Gerenciamento de chamados

Listagem de chamados com pesquisa, filtros, prioridades e status.

![Chamados](docs/screenshots/tickets.png)

### Detalhes do chamado

Acompanhamento de solicitações, comentários, atribuição de responsáveis e histórico de alterações.

![Detalhes do chamado](docs/screenshots/ticket-details.png)

### Gerenciamento de usuários

Administração de contas, permissões e controle de usuários ativos e inativos.

![Usuários](docs/screenshots/users.png)

## Funcionalidades

### Autenticação e segurança

- Autenticação por e-mail e senha.
- Gerenciamento de sessões com JWT.
- Controle de acesso baseado em papéis (RBAC).
- Hash de senhas com bcrypt.
- Validação de dados no servidor com Zod.
- Rate Limiting persistente no PostgreSQL.
- Bloqueio temporário após tentativas excessivas de login.
- Bloqueio de acesso para contas desativadas.
- Proteção das Server Actions.
- Política de senha com mínimo de 12 caracteres para novas senhas.

### Gerenciamento de chamados

- Criação e visualização de chamados.
- Atribuição de responsáveis.
- Gerenciamento de status e prioridades.
- Classificação por categoria.
- Comentários nos chamados.
- Histórico de alterações.
- Pesquisa, filtros e paginação.
- Validação de responsáveis ativos.

### Gerenciamento de usuários

- Cadastro de usuários.
- Definição de perfis de acesso.
- Ativação e desativação de contas.
- Visualização de indicadores de atividade.
- Proteção contra desativação da própria conta.
- Proteção contra desativação do último administrador ativo.

### Dashboard e configurações

- Indicadores de chamados.
- Listagem de chamados recentes.
- Pesquisa integrada de chamados.
- Estatísticas de acordo com o perfil de acesso.
- Atualização de perfil.
- Alteração de senha.
- Notificações visuais de sucesso e erro.

## Controle de acesso (RBAC)

| Funcionalidade                | ADMIN | AGENT | USER              |
| ----------------------------- | ----- | ----- | ----------------- |
| Visualizar todos os chamados  | Sim   | Sim   | Não               |
| Visualizar próprios chamados  | Sim   | Sim   | Sim               |
| Criar chamados                | Sim   | Sim   | Sim               |
| Adicionar comentários         | Sim   | Sim   | Próprios chamados |
| Alterar status                | Sim   | Sim   | Não               |
| Atribuir responsáveis         | Sim   | Não   | Não               |
| Cadastrar usuários            | Sim   | Não   | Não               |
| Ativar e desativar usuários   | Sim   | Não   | Não               |
| Visualizar indicadores gerais | Sim   | Sim   | Não               |
| Atualizar próprio perfil      | Sim   | Sim   | Sim               |
| Alterar própria senha         | Sim   | Sim   | Sim               |

## Tecnologias

| Tecnologia     | Finalidade                 |
| -------------- | -------------------------- |
| Next.js 16     | Framework full-stack       |
| React 19       | Interface de usuário       |
| TypeScript     | Tipagem estática           |
| PostgreSQL 17  | Banco de dados relacional  |
| Prisma ORM 7   | Persistência e migrations  |
| Auth.js        | Autenticação e sessões     |
| bcryptjs       | Hash de senhas             |
| Zod            | Validação de dados         |
| Tailwind CSS 4 | Estilização                |
| Lucide React   | Ícones                     |
| Sonner         | Notificações               |
| Docker Compose | Ambiente de banco de dados |
| ESLint         | Qualidade de código        |
| Git            | Controle de versão         |

## Arquitetura

A aplicação utiliza uma arquitetura full-stack baseada no Next.js App Router.

- Server Components para consultas e renderização no servidor.
- Client Components para formulários e interações.
- Server Actions para operações de escrita.
- Prisma ORM para comunicação com o banco de dados.
- Schemas de validação para entradas de dados.
- Autenticação e autorização executadas no servidor.
- Transações para atualização de chamados e registro de histórico.

### Fluxo de uma operação

```mermaid
flowchart TD
    A[Interface do usuário] --> B[Server Action]
    B --> C[Autenticação]
    C --> D[Validação de permissões]
    D --> E[Validação dos dados]
    E --> F[Prisma ORM]
    F --> G[(PostgreSQL)]
    G --> H[Resposta da operação]
    H --> I[Atualização da interface]
```

## Modelo de dados

O banco de dados é composto pelas seguintes entidades:

| Entidade       | Responsabilidade                       |
| -------------- | -------------------------------------- |
| User           | Usuários, credenciais e permissões     |
| Ticket         | Chamados de suporte                    |
| Comment        | Comunicação nos chamados               |
| TicketHistory  | Histórico de alterações                |
| LoginRateLimit | Controle de tentativas de autenticação |

## Estrutura do projeto

```text
support-flow/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── actions/
│   ├── app/
│   ├── components/
│   ├── generated/
│   ├── lib/
│   ├── schemas/
│   ├── auth.ts
│   └── proxy.ts
├── compose.yaml
├── prisma.config.ts
├── package.json
├── .env.example
└── README.md
```

## Pré-requisitos

- Node.js 24.
- npm.
- Git.
- Docker Desktop ou Docker Engine com Docker Compose.

## Instalação e execução

### 1. Clonar o repositório

```bash
git clone https://github.com/pedrogarciaphgs/support-flow.git
cd support-flow
```

### 2. Configurar as variáveis de ambiente

```bash
cp .env.example .env
```

Gere uma chave secreta:

```bash
openssl rand -base64 32
```

Configure o arquivo `.env`:

```env
DATABASE_URL="postgresql://supportflow:supportflow@localhost:5432/supportflow"
AUTH_SECRET="SUA_CHAVE_SECRETA"
```

Nunca versione o arquivo `.env` ou credenciais reais.

### 3. Instalar as dependências

```bash
npm ci
```

### 4. Iniciar o PostgreSQL

```bash
docker compose up -d
```

Verificar o container:

```bash
docker compose ps
```

### 5. Aplicar as migrations

```bash
npx prisma migrate deploy
npx prisma generate
```

### 6. Popular o banco de dados

```bash
npm run db:seed
```

O seed cria usuários e chamados de demonstração.

> Atenção: o seed remove dados existentes antes de recriar os registros de demonstração. Utilize exclusivamente em um banco de desenvolvimento.

### 7. Executar a aplicação

```bash
npm run dev
```

Acesse:

http://localhost:3000

## Usuários de demonstração

Após executar o seed:

| Perfil | E-mail                  | Senha  |
| ------ | ----------------------- | ------ |
| ADMIN  | pedro@supportflow.dev   | 123456 |
| AGENT  | mariana@supportflow.dev | 123456 |
| USER   | carlos@supportflow.dev  | 123456 |

Essas credenciais são destinadas exclusivamente ao ambiente local de demonstração. As senhas iniciais do seed são legadas e não representam a política aplicada à criação de novas contas.

Nunca utilize essas credenciais em produção.

## Rate Limiting

O sistema possui proteção contra tentativas excessivas de autenticação.

- Limite de cinco tentativas por conta dentro da janela de controle.
- Bloqueio temporário de 15 minutos ao exceder o limite.
- Persistência dos registros no PostgreSQL.
- Identificadores armazenados utilizando hash SHA-256.
- Incremento atômico do contador.
- Reinicialização do contador após autenticação bem-sucedida.

A proteção por conta está ativa independentemente da configuração de um proxy externo.

## Scripts disponíveis

| Comando            | Descrição                            |
| ------------------ | ------------------------------------ |
| `npm run dev`      | Inicia o ambiente de desenvolvimento |
| `npm run build`    | Gera a build de produção             |
| `npm run start`    | Executa a build de produção          |
| `npm run lint`     | Executa o ESLint                     |
| `npm run db:seed`  | Popula o banco de demonstração       |
| `npx tsc --noEmit` | Verifica a tipagem TypeScript        |

## Validação do projeto

Para verificar a qualidade do código:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Os testes funcionais manuais abrangem:

- Autenticação.
- Controle de permissões dos três perfis.
- Criação e atualização de chamados.
- Atribuição de responsáveis.
- Comentários e histórico.
- Gerenciamento de usuários.
- Atualização de perfil e senha.
- Bloqueio por tentativas excessivas de login.
- Pesquisa e filtros.

## Limitações conhecidas

O SupportFlow foi desenvolvido como projeto de portfólio, com escopo definido para a versão 0.1.0.

- O Rate Limiting por IP depende da configuração de um proxy confiável.
- A limpeza periódica dos registros de tentativas não está automatizada.
- A alteração de senha não invalida imediatamente todas as sessões anteriores.
- A validação funcional é realizada manualmente.
- A aplicação não possui ambiente público de produção.

## Objetivo do projeto

Demonstrar competências práticas em desenvolvimento de software:

- Desenvolvimento full-stack.
- Modelagem de bancos de dados relacionais.
- Autenticação e autorização.
- Segurança de aplicações web.
- Implementação de regras de negócio.
- Organização e manutenção de código.
- Controle de versão.
- Utilização de ambientes containerizados.

## Status

Versão 0.1.0 — escopo funcional concluído.

## Licença

Projeto desenvolvido para fins educacionais e de portfólio profissional.
