import path from "path";
import dotenv from "dotenv";

// Load server/.env regardless of the directory the process is started from.
// From src/config (ts-node) and dist/config (compiled) this resolves to server/.env.
dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
  quiet: true,
});
