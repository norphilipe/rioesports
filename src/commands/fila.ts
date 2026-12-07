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
interface Queue {
  id: string;
  players: string[];
}

const queues = new Map<string, Queue>();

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

function queueMessage({ id, players }: Queue, size: number) {
  const embed = new EmbedBuilder()
    .setTitle(`Fila RJVALS (${players.length}/${size})`)
    .setDescription(list(players))
    .setColor(0x22d3ee);
  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId(`${PREFIX}:entrar:${id}`).setLabel("Entrar").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`${PREFIX}:sair:${id}`).setLabel("Sair").setStyle(ButtonStyle.Secondary),
  );
  return { embeds: [embed], components: [row] };
}

export const fila: Command = {
  data: new SlashCommandBuilder()
    .setName("fila")
    .setDescription("Abre uma fila de partida customizada neste canal."),
  buttonPrefix: PREFIX,

  async execute(interaction, config) {
    // Se já houver fila no canal, ela é reaberta neste novo painel (com os mesmos jogadores)
    // e os botões do painel antigo deixam de valer.
    const players = queues.get(interaction.channelId)?.players ?? [];
    const queue: Queue = { id: interaction.id, players };
    queues.set(interaction.channelId, queue);
    await interaction.reply(queueMessage(queue, config.queueSize));
  },

  async handleButton(interaction, config) {
    const [, action, queueId] = interaction.customId.split(":");
    const queue = queues.get(interaction.channelId);
    if (!queue || queue.id !== queueId) {
      await interaction.reply({
        content: "Este painel não vale mais: a fila foi encerrada ou reaberta em outra mensagem. Use /fila para ver a atual.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    const { players } = queue;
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
      await interaction.update(queueMessage(queue, config.queueSize));
      return;
    }

    // Encerra a fila antes de qualquer await, para cliques simultâneos não caírem nela.
    queues.delete(interaction.channelId);
    const drawn = shuffle(players);
    const half = config.queueSize / 2;
    const embed = new EmbedBuilder()
      .setTitle("Partida formada!")
      .setColor(0x22c55e)
      .addFields(
        { name: "Time A", value: list(drawn.slice(0, half)), inline: true },
        { name: "Time B", value: list(drawn.slice(half)), inline: true },
      )
      .setFooter({ text: "Times sorteados. Use /fila para abrir uma nova fila." });
    try {
      await interaction.update({ embeds: [embed], components: [] });
    } catch (error) {
      // Se o Discord não aplicar o resultado, devolve a fila para ninguém perder a vaga.
      if (!queues.has(interaction.channelId)) queues.set(interaction.channelId, queue);
      throw error;
    }
  },
};
