# BookStore Manager CLI

Aplicação de linha de comando para gerenciar o catálogo de uma livraria, seus clientes e os empréstimos de livros. O sistema utiliza PostgreSQL para armazenar os dados e TypeScript para implementar a aplicação em camadas.

**Repositório:** [zotoma-dev/bookstore-manager-cli-final](https://github.com/zotoma-dev/bookstore-manager-cli-final)

## Objetivo

Oferecer operações de cadastro, consulta, atualização e exclusão para autores, livros e clientes, além do controle de empréstimos e devoluções. O estoque disponível é atualizado quando um empréstimo é registrado ou devolvido.

## Tecnologias

- Node.js e TypeScript
- PostgreSQL
- `pg` para acesso ao banco de dados
- `dotenv` para carregar as configurações do arquivo `.env`
- `tsx` para executar o código TypeScript em desenvolvimento

## Funcionalidades

### Autores

- Cadastrar e listar autores.
- Buscar autor por ID.
- Atualizar nome e nacionalidade.
- Excluir autor, com tratamento para vínculos existentes com livros.

### Livros

- Cadastrar e listar livros.
- Buscar livro por ID.
- Atualizar título, autor, ano e quantidade total.
- Excluir livro.
- Consultar estoque total e disponível.

### Clientes

- Cadastrar e listar clientes.
- Buscar cliente por ID.
- Atualizar nome, e-mail e telefone.
- Excluir cliente, com tratamento para empréstimos vinculados.

### Empréstimos e devoluções

- Registrar empréstimo para um livro e cliente existentes, se houver exemplar disponível.
- Listar todos os empréstimos ou somente os ativos.
- Buscar empréstimo por ID.
- Registrar a devolução de um empréstimo ativo.
- Atualizar o estoque disponível nas operações de empréstimo e devolução.

## Pré-requisitos

- Node.js e npm instalados.
- PostgreSQL instalado e em execução.
- Um banco de dados PostgreSQL criado e acessível com as credenciais configuradas no `.env`.

O banco e as tabelas precisam estar disponíveis antes de iniciar a aplicação. A conexão é configurada em `src/database/connection.ts` usando as variáveis de ambiente descritas abaixo.

## Instalação e configuração

Clone o repositório e entre na pasta do projeto:

```bash
git clone https://github.com/zotoma-dev/bookstore-manager-cli-final.git
cd bookstore-manager-cli-final
```

Instale as dependências declaradas no projeto:

```bash
npm install
```

### Banco de dados PostgreSQL

Crie o banco de dados que será usado pela aplicação. Por exemplo, com o nome configurado no `.env.example`:

```bash
createdb bookstore_manager
```

O arquivo `src/database/schema.sql` descreve as tabelas `autores`, `clientes`, `livros` e `emprestimos`, seus campos, chaves estrangeiras e restrições. Se as tabelas ainda não existirem, aplique esse schema ao banco:

```bash
psql -d bookstore_manager -f src/database/schema.sql
```

O schema usa `CREATE TABLE IF NOT EXISTS`. Se as tabelas já estiverem criadas, não é necessário executar novamente para iniciar o programa.

### Variáveis de ambiente

Crie o arquivo `.env` na raiz do projeto usando `.env.example` como referência:

```bash
cp .env.example .env
```

Configure no `.env` os valores adequados ao seu ambiente:

| Variável | Descrição |
| --- | --- |
| `DB_HOST` | Host do servidor PostgreSQL. |
| `DB_PORT` | Porta do PostgreSQL. |
| `DB_USER` | Usuário usado para conectar ao banco. |
| `DB_PASSWORD` | Senha desse usuário. |
| `DB_NAME` | Nome do banco de dados criado. |

Não compartilhe o arquivo `.env` nem inclua credenciais reais em documentação ou no controle de versão.

## Executar e verificar

Inicie a aplicação em modo de desenvolvimento:

```bash
npm run dev
```

O script de desenvolvimento verifica a conexão com o PostgreSQL ao iniciar. Com a conexão estabelecida, o menu principal oferece autores, livros, clientes, empréstimos e saída.

Verifique os tipos TypeScript sem gerar arquivos:

```bash
npm run typecheck
```

Compile o projeto para `dist/`:

```bash
npm run build
```

Após compilar, execute a versão gerada com:

```bash
npm start
```

## Estrutura do projeto

```text
src/
├── controllers/       # Coordenação entre menus e serviços
├── database/
│   ├── connection.ts  # Pool de conexões PostgreSQL
│   └── schema.sql     # Definição das tabelas e restrições
├── menus/             # Interação com o terminal
├── models/            # Modelos das entidades
├── repositories/      # Consultas e operações no banco
├── services/          # Regras de negócio e validações
├── utils/
│   └── terminal.ts    # Instância compartilhada do terminal
└── main.ts            # Inicialização e menu principal
```

## Arquitetura em camadas

- **Models:** representam autores, livros, clientes e empréstimos.
- **Repositories:** executam consultas SQL parametrizadas e fazem o mapeamento dos resultados do PostgreSQL.
- **Services:** validam entradas e aplicam regras de negócio, como disponibilidade de estoque e estado de um empréstimo.
- **Controllers:** chamam os serviços e apresentam os resultados das operações.
- **Menus:** recebem as opções e os dados pelo terminal compartilhado em `src/utils/terminal.ts`.

O `src/main.ts` inicializa a conexão e encaminha o usuário para cada menu. As operações de empréstimo e devolução atualizam o registro e o estoque dentro de transações PostgreSQL.

## Banco de dados

O schema em `src/database/schema.sql` define quatro tabelas:

| Tabela | Campos principais | Relacionamentos e regras |
| --- | --- | --- |
| `autores` | `id`, `nome`, `nacionalidade` | Um autor pode estar relacionado a vários livros. |
| `clientes` | `id`, `nome`, `email`, `telefone` | `email` é único; um cliente pode ter vários empréstimos. |
| `livros` | `id`, `titulo`, `ano`, `quantidade_total`, `quantidade_disponivel`, `autor_id` | `autor_id` referencia `autores.id`; restrição mantém as quantidades não negativas e a disponível até o total. |
| `emprestimos` | `id`, `livro_id`, `cliente_id`, `data_emprestimo`, `data_devolucao`, `status` | `livro_id` referencia `livros.id`; `cliente_id` referencia `clientes.id`; status e data de devolução devem ser compatíveis. |

Cada empréstimo se refere a um livro e a um cliente. O status é `ATIVO` enquanto `data_devolucao` estiver vazia e passa a `DEVOLVIDO` quando a devolução recebe uma data.
