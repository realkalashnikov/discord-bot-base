import {
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  SeparatorSpacingSize,
} from "discord.js";

/**
 * Exemplo de menu usando Components V2.
 * Note que V2 não usa Embeds nem Content comum.
 */
export function v2TestMenu() {
  // 1. Texto de cabeçalho
  const header = new TextDisplayBuilder()
    .setContent("### 🚀 Discord Components V2\nEsta é a nova forma de criar interfaces no Discord.");

  // 2. Divisória
  const separator = new SeparatorBuilder()
    .setSpacing(SeparatorSpacingSize.Small)
    .setDivider(true);

  // 3. Texto de corpo
  const body = new TextDisplayBuilder()
    .setContent("Abaixo temos um **Container** (que substitui o Embed) e botões normais que funcionam perfeitamente dentro do novo sistema.");

  // 4. Container (equivalente ao Embed)
  const container = new ContainerBuilder()
    .setAccentColor(0x5865f2)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        "**Vantagens do V2:**\n- Design mais limpo\n- Suporte a colunas (Grid)\n- Altamente modular"
      )
    );

  // 5. Botões (ActionRow continua sendo tipo 1)
  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder({
      custom_id: "v2_action",
      label: "Testar Botão",
      style: ButtonStyle.Success,
    }),
    new ButtonBuilder({
      custom_id: "info_dismiss/v2test", // ID compatível com o router "info_dismiss/:messageId"
      label: "Fechar",
      style: ButtonStyle.Secondary,
    })
  );

  return {
    flags: ["IsComponentsV2"],
    components: [header, separator, body, container, buttons],
  };
}
