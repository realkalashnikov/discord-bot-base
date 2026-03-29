import { readdirSync } from "fs";
import { join } from "path";
import { pathToFileURL } from "url";
import { globalEventMiddleware } from "../middlewares/global.js";

// ── Constantes do Discord API (evita depender de builders) ──
const CommandType = {
  ChatInput: 1,
  User: 2,
  Message: 3,
};

const OptionType = {
  subcommand: 1,
  string: 3,
  integer: 4,
  boolean: 5,
  user: 6,
  channel: 7,
  role: 8,
  mentionable: 9,
  number: 10,
  attachment: 11,
};

/**
 * Constrói o objeto de opção para a API do Discord.
 */
function mapOption(opt) {
  const type = OptionType[opt.type];
  if (!type) return null;

  return {
    type,
    name: opt.name,
    description: opt.description || "Sem descrição.",
    required: opt.required || false,
    choices: opt.choices || undefined,
    autocomplete: opt.autocomplete || false,
    min_value: opt.minValue,
    max_value: opt.maxValue,
    min_length: opt.minLength,
    max_length: opt.maxLength,
  };
}

/**
 * Gera o JSON do comando para a API do Discord.
 */
function buildSlashData(command) {
  // ── Context Menu Commands (User / Message) ──
  if (command.type === "user" || command.type === "message") {
    return {
      name: command.name,
      type: command.type === "user" ? CommandType.User : CommandType.Message,
    };
  }

  // ── Chat Input (Slash) ──
  return {
    name: command.name,
    description: command.description || "Sem descrição.",
    type: CommandType.ChatInput,
    options: command.options?.map(mapOption).filter(Boolean) || [],
  };
}


// Carrega os eventos do Discord na pasta src/events/
export async function loadEvents(client) {
  const eventsPath = join(process.cwd(), "src", "events");
  try {
    const eventFiles = readdirSync(eventsPath).filter(file => file.endsWith(".js"));

    for (const file of eventFiles) {
      const filePath = pathToFileURL(join(eventsPath, file)).href;
      const { default: event } = await import(filePath);

      if (event.once) {
        client.once(event.name, async (...args) => {
          const isGlobalEventAllowed = await globalEventMiddleware(event, args, client);
          if (!isGlobalEventAllowed) return;

          if (typeof event.middleware === "function") {
            const mResult = await event.middleware(...args, client);
            if (mResult === false) return;
          }
          await event.execute(...args, client);
        });
      } else {
        client.on(event.name, async (...args) => {
          const isGlobalEventAllowed = await globalEventMiddleware(event, args, client);
          if (!isGlobalEventAllowed) return;

          if (typeof event.middleware === "function") {
            const mResult = await event.middleware(...args, client);
            if (mResult === false) return;
          }
          await event.execute(...args, client);
        });
      }
    }
    console.log(`✅ ${eventFiles.length} eventos carregados.`);
  } catch (error) {
    console.warn("⚠️  Aviso: Pasta de eventos vazia ou não encontrada.");
  }
}

// Carrega os comandos unificados da pasta src/commands/
export async function loadCommands(client) {
  const commandsPath = join(process.cwd(), "src", "commands");
  client.commands = new Map();
  client.slashData = [];

  try {
    const entries = readdirSync(commandsPath, { withFileTypes: true });

    let count = 0;

    for (const entry of entries) {
      const isDir = entry.isDirectory();
      const category = isDir ? entry.name : "geral";

      const files = isDir
        ? readdirSync(join(commandsPath, entry.name))
            .filter((f) => f.endsWith(".js"))
            .map((f) => join(commandsPath, entry.name, f))
        : entry.name.endsWith(".js")
          ? [join(commandsPath, entry.name)]
          : [];

      for (const filePath of files) {
        const fileUrl = pathToFileURL(filePath).href;
        const { default: command } = await import(fileUrl);

        if (!command.name) continue;

        // Atribui a categoria baseada na subpasta
        command.category = command.category || category;

        client.commands.set(command.name, command);

        // Auto-build do slash command
        if (command.slash || command.type === "user" || command.type === "message") {
          client.slashData.push(buildSlashData(command));
        }

        count++;
      }
    }

    console.log(`✅ ${count} comandos carregados.`);
  } catch (error) {
    console.error("❌ Erro ao carregar comandos:", error);
  }
}

// Carrega os componentes interativos do bot da pasta src/components/
// Cada componente declara:
//   customId: string (exato ou com params estilo Express: "profile/:userId")
//           | RegExp
//   types: string[]             — quais tipos de interação ele aceita ("button", "selectMenu", "modal")
//   match?: (id) => boolean     — (opcional) lógica custom de match, sobrescreve customId
//   execute: (interaction, client, params) => void
export async function loadComponents(client) {
  const componentsPath = join(process.cwd(), "src", "components");
  client.components = [];

  try {
    const entries = readdirSync(componentsPath, { withFileTypes: true });

    let count = 0;

    for (const entry of entries) {
      // Suporta arquivos soltos ou dentro de subpastas
      const files = entry.isDirectory()
        ? readdirSync(join(componentsPath, entry.name))
            .filter((f) => f.endsWith(".js"))
            .map((f) => join(componentsPath, entry.name, f))
        : entry.name.endsWith(".js")
          ? [join(componentsPath, entry.name)]
          : [];

      for (const filePath of files) {
        const fileUrl = pathToFileURL(filePath).href;
        const { default: component } = await import(fileUrl);

        if (!component.customId && !component.match) continue;

        // Normaliza types para um array caso tenha sido passado como string
        if (typeof component.types === "string") {
          component.types = [component.types];
        }

        // Compila customId com params estilo Express (:param) em regex
        if (typeof component.customId === "string" && component.customId.includes(":")) {
          const paramNames = [];
          const pattern = component.customId.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g, (_, name) => {
            paramNames.push(name);
            return "([^/]+)";
          });

          component._paramNames = paramNames;
          component._paramRegex = new RegExp(`^${pattern}$`);
        }

        client.components.push(component);
        count++;
      }
    }
    console.log(`✅ ${count} componentes interativos carregados.`);
  } catch (error) {
    console.warn("⚠️ Aviso: Pasta de componentes vazia ou não encontrada.");
  }
}

// Função utilitária usada pelo interactionCreate para encontrar o componente certo.
// Retorna { component, params } ou null.
export function resolveComponent(client, interaction) {
  const id = interaction.customId;

  // Determina o "tipo" da interação
  let type;
  if (interaction.isButton()) type = "button";
  else if (interaction.isAnySelectMenu()) type = "selectMenu";
  else if (interaction.isModalSubmit()) type = "modal";
  else return null;

  for (const comp of client.components) {
    // Checa se o tipo bate (se types foi definido)
    if (comp.types && !comp.types.includes(type)) continue;

    // Match customizado tem prioridade
    if (typeof comp.match === "function") {
      if (comp.match(id, type, interaction)) return { component: comp, params: {} };
      continue;
    }

    // customId como RegExp puro (sem params)
    if (comp.customId instanceof RegExp) {
      if (comp.customId.test(id)) return { component: comp, params: {} };
      continue;
    }

    // customId com route params compilado (:param)
    if (comp._paramRegex) {
      const match = id.match(comp._paramRegex);
      if (match) {
        const params = {};
        comp._paramNames.forEach((name, i) => {
          params[name] = match[i + 1];
        });
        return { component: comp, params };
      }
      continue;
    }

    // customId como string exata
    if (comp.customId === id) return { component: comp, params: {} };
  }

  return null;
}

