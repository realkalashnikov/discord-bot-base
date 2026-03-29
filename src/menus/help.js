import {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";

/**
 * Agrupa os comandos do client por categoria.
 */
function getCategories(commands) {
  const categories = new Map();

  for (const [, cmd] of commands) {
    if (cmd.type === "user" || cmd.type === "message") continue;

    const cat = cmd.category || "geral";
    if (!categories.has(cat)) categories.set(cat, []);
    categories.get(cat).push(cmd);
  }

  return categories;
}

const CATEGORY_ICONS = {
  admin: "🛡️",
  util: "🔧",
  fun: "🎉",
  music: "🎵",
  moderation: "⚒️",
  economy: "💰",
  geral: "📁",
};

const COMMANDS_PER_PAGE = 5;

/**
 * Menu principal do help usando builders com dados em objetos.
 */
export function helpMainMenu(client, prefix) {
  const categories = getCategories(client.commands);

  const description = [];
  const selectOptions = [];

  for (const [name, cmds] of categories) {
    const icon = CATEGORY_ICONS[name] || "📂";
    description.push(`${icon} **${capitalize(name)}** — ${cmds.length} comando(s)`);
    selectOptions.push({
      label: capitalize(name),
      value: name,
      description: `${cmds.length} comando(s)`,
      emoji: { name: icon },
    });
  }

  const embed = new EmbedBuilder({
    title: "📖 Central de Ajuda",
    description:
      description.join("\n") +
      `\n\n` +
      `> Prefixo atual: \`${prefix}\`\n` +
      `> Selecione uma categoria abaixo para ver os comandos.`,
    color: 0x5865f2,
    footer: { text: `${client.commands.size} comandos no total` },
    timestamp: new Date().toISOString(),
  });

  const selectMenu = new StringSelectMenuBuilder({
    custom_id: "help/select/0",
    placeholder: "Selecione uma categoria...",
    options: selectOptions,
  });

  const row = new ActionRowBuilder().addComponents(selectMenu);

  return { embeds: [embed], components: [row] };
}

/**
 * Menu de uma categoria específica com paginação.
 */
export function helpCategoryMenu(client, category, page, prefix) {
  const categories = getCategories(client.commands);
  const commands = categories.get(category);

  if (!commands || commands.length === 0) {
    return {
      embeds: [new EmbedBuilder({ title: "❌ Categoria não encontrada", color: 0xed4245 })],
      components: [],
    };
  }

  const totalPages = Math.ceil(commands.length / COMMANDS_PER_PAGE);
  const currentPage = Math.max(0, Math.min(page, totalPages - 1));
  const start = currentPage * COMMANDS_PER_PAGE;
  const pageCommands = commands.slice(start, start + COMMANDS_PER_PAGE);

  const icon = CATEGORY_ICONS[category] || "📂";

  const commandLines = pageCommands.map((cmd) => {
    const types = [];
    if (cmd.slash) types.push("`/`");
    if (cmd.prefix) types.push(`\`${prefix}\``);

    const optionsStr = cmd.options
      ? cmd.options.map((o) => (o.required ? `<${o.name}>` : `[${o.name}]`)).join(" ")
      : "";

    return (
      `**${cmd.name}** ${optionsStr}\n` +
      `> ${cmd.description || "Sem descrição."} — ${types.join(" ")}`
    );
  });

  const embed = new EmbedBuilder({
    title: `${icon} ${capitalize(category)}`,
    description: commandLines.join("\n\n"),
    color: 0x5865f2,
    footer: { text: `Página ${currentPage + 1}/${totalPages} • ${commands.length} comando(s)` },
    timestamp: new Date().toISOString(),
  });

  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder({
      custom_id: `help/${category}/${currentPage - 1}`,
      emoji: { name: "◀️" },
      style: ButtonStyle.Secondary,
      disabled: currentPage === 0,
    }),
    new ButtonBuilder({
      custom_id: "help/home/0",
      emoji: { name: "🏠" },
      style: ButtonStyle.Primary,
    }),
    new ButtonBuilder({
      custom_id: `help/${category}/${currentPage + 1}`,
      emoji: { name: "▶️" },
      style: ButtonStyle.Secondary,
      disabled: currentPage >= totalPages - 1,
    }),
  );

  return { embeds: [embed], components: [buttons] };
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
