import { ajuda } from "./ajuda.js";
import { fila } from "./fila.js";
import { ping } from "./ping.js";
import type { Command } from "./types.js";

export const commands: Command[] = [ping, ajuda, fila];
