function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Variável de ambiente ${name} não configurada. Veja o .env.example.`);
  }
  return value;
}

function optionalInt(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value) || value < 2 || value % 2 !== 0) {
    throw new Error(`${name} precisa ser um número par maior ou igual a 2.`);
  }
  return value;
}

export function loadConfig() {
  return {
    token: required("DISCORD_TOKEN"),
    clientId: required("DISCORD_CLIENT_ID"),
    guildId: process.env.DISCORD_GUILD_ID?.trim() || undefined,
    queueSize: optionalInt("QUEUE_SIZE", 10),
  };
}

export type Config = ReturnType<typeof loadConfig>;
