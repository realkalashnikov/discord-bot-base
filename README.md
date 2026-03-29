# 🚀 Discord Bot Base — Premium & Scalable (Arquitetura V2)

Uma base moderna, performática e extremamente extensível para bots do Discord, focada em **DX (Developer Experience)** e resiliência. Construída sobre o runtime **Bun** para máxima performance.

---

## ✨ Destaques da V2

-   **⚡ Runtime Bun (Nativo)**: Execução ultrarrápida e hot-reload integrado.
-   **📡 Sharding & Anti-Crash**: Gerenciamento de shards pronto para produção e proteção global contra erros fatais (`Unhandled Rejections/Exceptions`).
-   **🧩 Unified Context (ctx)**: Abstração poderosa: escreva seu comando uma vez e ele rodará via Slash (`/`) ou Prefixo (`!`).
-   **🛡️ Sistema de Middlewares Duplo**:
    -   **Global**: Intercepte todos os Comandos, Interações e Eventos em um único lugar (`#middlewares/global.js`).
    -   **Local**: Adicione regras específicas dentro de cada arquivo (`middleware()`).
-   **🌍 i18n Inteligente (Per-User)**: Localização automática via cliente Discord ou override manual com comando `/setlanguage`.
-   **🛃 Validador Automático**: Gerenciamento nativo de **Cooldowns**, restrição **Developer Only** e checagem de permissões (**Bot/User**).
-   **🛤️ Smart Component Routes**: Sistema de rotas dinâmicas para botões, menus e modais (ex: `profile/:userId`).
-   **🚀 Fastify Web Server**: Servidor web integrado para status checks ou dashboards.
-   **💾 MongoDB (Models Separadas)**: Organização clara de dados em `src/database/models/` com caches otimizados.

---

## 📂 Estrutura de Pastas

A base utiliza **Subpath Imports** configurados no `package.json` para facilitar o desenvolvimento.

| Alias | Pasta | Descrição |
| :--- | :--- | :--- |
| `#commands/` | `src/commands` | Comandos Slash, Prefix e Context Menu. |
| `#components/` | `src/components` | Handlers de interações (botões, menus, etc) com rotas. |
| `#database/` | `src/database` | Conexão com MongoDB e `#database/models/`. |
| `#events/` | `src/events` | Handlers para eventos com suporte a middlewares globais. |
| `#functions/` | `src/functions` | Core: Context, Loaders, Validator e i18n. |
| `#menus/` | `src/menus` | Fábricas de embeds e componentes interativos. |
| `#middlewares/` | `src/middlewares` | Lógica de interceptação global (Commands, Events, Components). |
| `#server/` | `src/server` | Servidor Web Fastify e suas rotas. |

---

## 🛠️ Como Começar

### 1. Requisitos
- [Bun](https://bun.sh) instalado.
- Instância do MongoDB (local ou Atlas).

### 2. Instalação
```bash
# Clone o repositório
git clone https://github.com/realkalashnikov/discord-bot-base seu-bot
cd seu-bot

# Instale as dependências
bun install
```

### 3. Configuração
Crie um arquivo `.env` na raiz:
```env
DISCORD_TOKEN=seu_token_aqui
MONGO_URI=mongodb://localhost:27017/seu-bot
PREFIX=!
DEVELOPERS=ID1,ID2
```

### 4. Scripts
| Comando | Descrição |
| :--- | :--- |
| `bun run dev` | Inicia o bot em modo de desenvolvimento (Execução única). |
| `bun run dev:watch` | Inicia o bot com hot-reload automático (Recomendado). |
| `bun run start` | Inicia o bot em produção com **ShardingManager**. |

---

## 📸 Screenshots

Aqui estão exemplos do bot funcionando na prática.

### Console de Inicialização:
![Console Init](screenshots/console-init.png)

### Menção e Help:
![Menção e Help](screenshots/mention-help.png)

### Componentes V2 em Ação:
![Exemplo Componentes V2](screenshots/components-v2.png)

---

## 📝 Exemplo com Middleware e Tags Globais

```javascript
export default {
  name: "ping",
  description: "Verifica a latência do bot",
  slash: true,
  prefix: true,
  cooldown: 5,
  
  // Middleware Local: Roda ANTES do execute() 
  // (Funciona em Eventos, Interações e Componentes)
  async middleware(ctx) {
     if (ctx.client.ws.ping === -1) {
       await ctx.reply({ content: "⚠️ API instável.", flags: ["Ephemeral"] });
       return false; // Aborta a execução
     }
     return true; // Continua para o execute()
  },
  
  async execute(ctx) {
    // i18n automático baseado no perfil do usuário
    const msg = ctx.t("commands:ping.response", { ws: ctx.client.ws.ping });
    await ctx.reply(msg);
  }
};
```

## 👤 Autor & Suporte

Este projeto foi originalmente idealizado e desenvolvido por **Rafael da Silva**.

-   **GitHub:** [realkalashnikov](https://github.com/realkalashnikov)
-   **Servidor de Suporte (Discord):** [Junte-se à nossa comunidade](https://discord.gg/7Fw7snafYS)

Sinta-se livre para entrar no servidor caso tenha dúvidas, queira relatar bugs ou precise de alguma ajuda para configurar sua instância!

---

## ⚖️ Licença
Inspirada na arquitetura [Constatic](https://github.com/rinckodev/constatic). Distribuído sob a licença MIT. Copyright (c) 2026 Rafael da Silva.
