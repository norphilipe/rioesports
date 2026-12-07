import { MessageFlags,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  SlashCommandBuilder,
  userMention,
} from "discord.js";
import type { Command } from "./types.js";

/**
 * Fila em memória, uma por canal. É reiniciada se o bot reiniciar.
 * A próxima etapa é guardar filas e partidas no Supabase.
 */
const queues = new Map<string, string[]>();

const PREFIX = "fila";

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function list(players: string[]): string {
  return players.length ? players.map((id, i) => `${i + 1}. ${userMention(id)}`).join("\n") : "Ninguém ainda.";
}

function queueMessage(players: string[], size: number) {
  const embed = new EmbedBuilder()
    .setTitle(`Fila RJVALS (${players.length}/${size})`)
    .setDescription(list(players))
    .setColor(0x22d3ee);
  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId(`${PREFIX}:entrar`).setLabel("Entrar").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`${PREFIX}:sair`).setLabel("Sair").setStyle(ButtonStyle.Secondary),
  );
  return { embeds: [embed], components: [row] };
}

export const fila: Command = {
  data: new SlashCommandBuilder()
    .setName("fila")
    .setDescription("Abre uma fila de partida customizada neste canal."),
  buttonPrefix: PREFIX,

  async execute(interaction, config) {
    const players = queues.get(interaction.channelId) ?? [];
    queues.set(interaction.channelId, players);
    await interaction.reply(queueMessage(players, config.queueSize));
  },

  async handleButton(interaction, config) {
    const action = interaction.customId.split(":")[1];
    const players = queues.get(interaction.channelId) ?? [];
    queues.set(interaction.channelId, players);
    const userId = interaction.user.id;
    const inQueue = players.includes(userId);

    if (action === "entrar") {
      if (inQueue) {
        await interaction.reply({ content: "Você já está na fila.", flags: MessageFlags.Ephemeral });
        return;
      }
      players.push(userId);
    } else if (action === "sair") {
      if (!inQueue) {
        await interaction.reply({ content: "Você não está na fila.", flags: MessageFlags.Ephemeral });
        return;
      }
      players.splice(players.indexOf(userId), 1);
    } else {
      return;
    }

    if (players.length < config.queueSize) {
      await interaction.update(queueMessage(players, config.queueSize));
      return;
    }

    const drawn = shuffle(players.splice(0, config.queueSize));
    const half = config.queueSize / 2;
    const embed = new EmbedBuilder()
      .setTitle("Partida formada!")
      .setColor(0x22c55e)
      .addFields(
        { name: "Time A", value: list(drawn.slice(0, half)), inline: true },
        { name: "Time B", value: list(drawn.slice(half)), inline: true },
      )
      .setFooter({ text: "Times sorteados. Use /fila para abrir uma nova fila." });
    await interaction.update({ embeds: [embed], components: [] });
    queues.delete(interaction.channelId);
  },
};
