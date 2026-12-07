import { MessageFlags, EmbedBuilder, SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";

export const ajuda: Command = {
  data: new SlashCommandBuilder()
    .setName("ajuda")
    .setDescription("Mostra os comandos do RJVALS."),
  async execute(interaction, config) {
    const half = config.queueSize / 2;
    const embed = new EmbedBuilder()
      .setTitle("RJVALS")
      .setDescription("Bot de partidas customizadas de esports.")
      .setColor(0x22d3ee)
      .addFields(
        { name: "/fila", value: `Abre uma fila neste canal. Com ${config.queueSize} jogadores, o bot sorteia dois times de ${half}.` },
        { name: "/ping", value: "Verifica se o bot está online." },
        { name: "/ajuda", value: "Mostra esta mensagem." },
      );
    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
