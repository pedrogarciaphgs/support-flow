# SupportFlow

**SupportFlow** é uma aplicação web de gerenciamento de chamados de suporte técnico (Help Desk), desenvolvida com foco em organização, controle de acesso e rastreabilidade das operações.

O projeto simula um ambiente de suporte com três níveis de acesso: administrador, agente de suporte e usuário.

## Tecnologias

- **Next.js 16** — framework full-stack React.
- **React 19** — construção da interface.
- **TypeScript** — tipagem estática.
- **PostgreSQL 17** — banco de dados relacional.
- **Prisma ORM 7** — acesso e gerenciamento do banco de dados.
- **Auth.js** — autenticação e gerenciamento de sessões.
- **bcryptjs** — hash de senhas.
- **Zod** — validação de dados.
- **Tailwind CSS 4** — estilização.
- **Docker** — ambiente de banco de dados.

## Funcionalidades

- Autenticação de usuários.
- Controle de acesso baseado em papéis (RBAC).
- Gerenciamento de chamados.
- Atribuição de chamados a agentes.
- Controle de status e prioridades.
- Comentários nos chamados.
- Histórico de alterações dos chamados.

### Perfis de acesso

| Perfil | Responsabilidade                                   |
| ------ | -------------------------------------------------- |
| ADMIN  | Administração do sistema                           |
| AGENT  | Atendimento e gerenciamento de chamados atribuídos |
| USER   | Abertura e acompanhamento de chamados              |

## Pré-requisitos

Antes de iniciar, instale:

- Node.js 24 ou superior.
- npm.
- Git.
- Docker Desktop ou Docker Engine com Docker Compose.

## Instalação

### 1. Clonar o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd support-flow
```

### 2. Instalar as dependências

```bash
npm ci
```

### 3. Configurar as variáveis de ambiente

Crie seu arquivo local:

```bash
cp .env.example .env
```

Gere uma chave secreta:

```bash
openssl rand -base64 32
```

Copie o resultado e substitua o valor de `AUTH_SECRET` no arquivo `.env`.

O arquivo deverá conter:

```env
DATABASE_URL="postgresql://supportflow:supportflow@localhost:5432/supportflow"
AUTH_SECRET="SUA_CHAVE_SECRETA"
```

**Importante:** nunca envie seu arquivo `.env` ou suas credenciais reais para o GitHub.

### 4. Iniciar o PostgreSQL

Na raiz do projeto:

```bash
docker compose up -d
```

Verifique o estado do container:

```bash
docker compose ps
```

### 5. Aplicar as migrations

```bash
npx prisma migrate dev
```

Esse comando cria a estrutura do banco de dados com base nas migrations versionadas no projeto.

### 6. Popular o banco de dados

```bash
npx prisma db seed
```

O seed cria usuários e chamados de demonstração.

**Atenção:** o seed atual remove os dados existentes de comentários, chamados e usuários antes de recriar os registros de demonstração. Utilize apenas em ambiente de desenvolvimento.

### 7. Executar a aplicação

```bash
npm run dev
```

Acesse:

http://localhost:3000

## Usuários de demonstração

Após executar o seed:

| Perfil        | E-mail                  | Senha  |
| ------------- | ----------------------- | ------ |
| Administrador | pedro@supportflow.dev   | 123456 |
| Agente        | mariana@supportflow.dev | 123456 |
| Usuário       | carlos@supportflow.dev  | 123456 |

**Atenção:** essas credenciais são exclusivamente para desenvolvimento e testes. Não as utilize em produção.

## Scripts disponíveis

| Comando           | Descrição                            |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Inicia o servidor de desenvolvimento |
| `npm run build`   | Gera a build de produção             |
| `npm run start`   | Inicia a aplicação em produção       |
| `npm run lint`    | Executa o ESLint                     |
| `npm run db:seed` | Executa o seed do banco              |

## Banco de dados

O projeto utiliza PostgreSQL com Prisma ORM.

As migrations estão versionadas em:

```text
prisma/migrations/
```

O schema principal está em:

```text
prisma/schema.prisma
```

A configuração do Prisma está em:

```text
prisma.config.ts
```

## Estrutura do projeto

```text
support-flow/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── actions/
│   ├── generated/
│   └── ...
├── compose.yaml
├── prisma.config.ts
├── package.json
├── .env.example
└── README.md
```

## Desenvolvimento

O SupportFlow é um projeto em evolução, desenvolvido com foco em boas práticas de engenharia de software, organização de código, segurança e arquitetura backend.

O objetivo é evoluir a aplicação para uma solução de suporte técnico com características de um produto SaaS.

## Licença

Projeto em desenvolvimento para fins de estudo e portfólio profissional.
