import { REST, Routes } from "discord.js";
import { commands } from "./commands/index.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const rest = new REST().setToken(config.token);
const body = commands.map((command) => command.data.toJSON());

const route = config.guildId
  ? Routes.applicationGuildCommands(config.clientId, config.guildId)
  : Routes.applicationCommands(config.clientId);

await rest.put(route, { body });
console.log(
  `${body.length} comandos registrados ${config.guildId ? `no servidor ${config.guildId}` : "globalmente"}.`,
);
