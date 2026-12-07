import { MessageFlags, Client, Events, GatewayIntentBits, REST, Routes } from "discord.js";
import { commands } from "./commands/index.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const byName = new Map(commands.map((command) => [command.data.name, command]));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, async (ready) => {
  console.log(`RJVALS online como ${ready.user.tag}.`);

  // Registra os comandos ao iniciar, para não exigir um passo manual.
  const rest = new REST().setToken(config.token);
  const body = commands.map((command) => command.data.toJSON());
  const route = config.guildId
    ? Routes.applicationGuildCommands(config.clientId, config.guildId)
    : Routes.applicationCommands(config.clientId);
  try {
    await rest.put(route, { body });
    console.log(`${body.length} comandos registrados ${config.guildId ? "no servidor" : "globalmente"}.`);
  } catch (error) {
    console.error("Falha ao registrar comandos:", error);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      await byName.get(interaction.commandName)?.execute(interaction, config);
    } else if (interaction.isButton()) {
      const prefix = interaction.customId.split(":")[0];
      const command = commands.find((c) => c.buttonPrefix === prefix);
      await command?.handleButton?.(interaction, config);
    }
  } catch (error) {
    console.error("Erro ao tratar interação:", error);
    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: "Algo deu errado. Tente de novo.", flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    void client.destroy().finally(() => process.exit(0));
  });
}

await client.login(config.token);
