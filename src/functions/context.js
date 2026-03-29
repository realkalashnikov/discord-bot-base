import { MessageFlags } from "discord.js";
import i18next from "i18next";

/**
 * Contexto unificado para comandos.
 * Abstrai as diferenças entre Slash Command e Prefix Command,
 * oferecendo uma API consistente para o autor do comando.
 */
export class CommandContext {
  /**
   * @param {Object} options
   * @param {import("discord.js").ChatInputCommandInteraction} [options.interaction]
   * @param {import("discord.js").Message} [options.message]
   * @param {Object} options.command - O objeto do comando
   * @param {string[]} [options.args=[]] - Args já parseados
   * @param {import("discord.js").Client} options.client
   */
  constructor({ interaction, message, command, args = [], client }) {
    this.interaction = interaction || null;
    this.message = message || null;
    this.command = command;
    this.client = client;
    this.args = args;

    this.isSlash = !!interaction;
    this.isPrefix = !!message;

    // Propriedades unificadas
    const source = interaction || message;
    this.user = interaction?.user || message?.author;
    this.member = interaction?.member || message?.member;
    this.guild = source?.guild || null;
    this.channel = source?.channel || null;
    this.channelId = source?.channelId || null;
    this.guildId = source?.guildId || null;

    // Idioma
    this.locale = interaction?.locale || "en";

    // Prefixo (opcional, preenchido no prefix context)
    this.prefix = null;

    /** @type {Map<string, *>} */
    this.argsMap = new Map();
    /** @private */
    this._replied = false;
    /** @private */
    this._deferred = false;
    /** @type {any} @private */
    this._lastReply = null;
  }

  /**
   * Traduz uma chave usando i18next.
   * @param {string} key
   * @param {Object} [options]
   */
  t(key, options = {}) {
    return i18next.t(key, { lng: this.locale, ...options });
  }

  _normalizePayload(payload) {
    if (typeof payload === "string") return { content: payload };

    let data = { ...payload };

    // Converte array de flags ["Ephemeral", "IsComponentsV2"] para bitfield
    if (Array.isArray(data.flags)) {
      let bitfield = 0n;
      for (const flagName of data.flags) {
        if (MessageFlags[flagName] !== undefined) {
          bitfield |= BigInt(MessageFlags[flagName]);
        }
      }
      data.flags = bitfield;
    } else if (data.flags !== undefined) {
      data.flags = BigInt(data.flags);
    }

    const isV2 = data.flags && (BigInt(data.flags) & BigInt(MessageFlags.IsComponentsV2 || 0));

    // Fallback para Prefix Commands (mensagens comuns não suportam V2)
    if (isV2 && this.isPrefix) {
      const textDisplays = [];
      const classicComponents = [];

      // Função recursiva para "pescar" textos de componentes V2
      const extractText = (comps) => {
        if (!comps || !Array.isArray(comps)) return;
        for (const comp of comps) {
          const c = comp.toJSON ? comp.toJSON() : comp;
          
          // 16 = TextDisplay
          if (c.type === 16 || c.type === "text_display") {
            if (c.content) textDisplays.push(c.content);
          } 
          // 1, 18, 19 = ActionRow, Container, Section (podem ter filhos)
          else if ([1, 18, 19].includes(c.type) || ["action_row", "container", "section"].includes(c.type)) {
              // Se for ActionRow, salvamos para o fallback se tiver componentes compatíveis (botões/selects)
              if (c.type === 1 || c.type === "action_row") {
                classicComponents.push(c);
              }
              // Continua buscando texto dentro de containers/sections
              extractText(c.components);
          }
        }
      };

      extractText(data.components);

      data.content = textDisplays.join("\n\n");
      data.components = classicComponents;
      data.flags &= ~BigInt(MessageFlags.IsComponentsV2);

      // Se não sobrou conteúdo, fallback de segurança
      if (!data.content && data.components.length === 0) {
          data.content = "⚠️ _Este conteúdo só está disponível via comandos de barra (`/`)._";
      }
    }

    // Se for Components V2 (Interaction), garante serialização e remove lixo V1
    if (data.flags && (BigInt(data.flags) & BigInt(MessageFlags.IsComponentsV2 || 0))) {
      if (data.components) {
        data.components = data.components.map((c) => (c.toJSON ? c.toJSON() : c));
      }
      delete data.content;
      delete data.embeds;
    }

    // Compatibilidade de bitfield
    if (data.flags !== undefined && data.flags < BigInt(Number.MAX_SAFE_INTEGER)) {
      data.flags = Number(data.flags);
    }

    return data;
  }

  /**
   * Responde o comando. Funciona igualmente para slash e prefix.
   * @param {string | Object} payload
   */
  async reply(payload) {
    const data = this._normalizePayload(payload);

    if (this.isSlash) {
      if (this._deferred) {
        this._lastReply = await this.interaction.editReply(data);
      } else if (this._replied) {
        this._lastReply = await this.interaction.followUp(data);
      } else {
        this._lastReply = await this.interaction.reply(data);
      }
    } else {
      this._lastReply = await this.message.reply(data);
    }

    this._replied = true;
    return this._lastReply;
  }

  /**
   * Defer a resposta.
   * @param {Object} [options]
   */
  async defer({ ephemeral = false } = {}) {
    if (this.isSlash && !this._replied && !this._deferred) {
      await this.interaction.deferReply({ ephemeral });
      this._deferred = true;
    }
  }

  /**
   * Edita a resposta original.
   * @param {string | Object} payload
   */
  async editReply(payload) {
    const data = this._normalizePayload(payload);

    if (this.isSlash) {
      await this.interaction.editReply(data);
    } else if (this._lastReply && typeof this._lastReply.edit === "function") {
      await this._lastReply.edit(data);
    }
  }

  /**
   * Retorna o valor de um argumento pelo nome ou índice.
   * @param {string | number} nameOrIndex
   * @param {*} [fallback=null]
   */
  getArg(nameOrIndex, fallback = null) {
    if (typeof nameOrIndex === "number") {
      return this.args[nameOrIndex] ?? fallback;
    }

    if (this.argsMap) {
      return this.argsMap.get(nameOrIndex) ?? fallback;
    }

    return fallback;
  }
}


/**
 * Cria um CommandContext a partir de uma interação slash.
 * Extrai as opções do slash e converte em args (array) e argsMap (Map por nome).
 */
export function createSlashContext({ interaction, command, client }) {
  const args = [];
  const argsMap = new Map();

  if (interaction.options?.data) {
    for (const opt of interaction.options.data) {
      // Resolve o valor real (user, channel, role, etc.)
      const value = opt.user || opt.channel || opt.role || opt.member || opt.attachment || opt.value;
      args.push(value);
      argsMap.set(opt.name, value);
    }
  }

  const ctx = new CommandContext({ interaction, command, args, client });
  // @ts-ignore - Propriedade custom para roteamento de argumentos
  ctx.argsMap = argsMap;
  return ctx;
}

/**
 * Cria um CommandContext a partir de uma mensagem de prefix.
 */
export function createPrefixContext({ message, command, args, client }) {
  const argsMap = new Map();
  if (command.options) {
    command.options.forEach((opt, index) => {
      if (args[index] !== undefined) {
        argsMap.set(opt.name, args[index]);
      }
    });
  }

  const ctx = new CommandContext({ message, command, args, client });
  // @ts-ignore - Propriedade custom para roteamento de argumentos
  ctx.argsMap = argsMap;
  return ctx;
}
