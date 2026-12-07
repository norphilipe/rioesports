import { MessageFlags, SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";

export const ping: Command = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Verifica se o RJVALS está online."),
  async execute(interaction) {
    await interaction.reply({
      content: `Pong! Latência: ${Math.round(interaction.client.ws.ping)} ms.`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
