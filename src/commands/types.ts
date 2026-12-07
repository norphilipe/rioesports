import type {
  ButtonInteraction,
  ChatInputCommandInteraction,
  SlashCommandOptionsOnlyBuilder,
} from "discord.js";
import type { Config } from "../config.js";

export interface Command {
  data: SlashCommandOptionsOnlyBuilder;
  execute(interaction: ChatInputCommandInteraction, config: Config): Promise<void>;
  /** Prefixo dos customId de botões tratados por este comando. */
  buttonPrefix?: string;
  handleButton?(interaction: ButtonInteraction, config: Config): Promise<void>;
}
