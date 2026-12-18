"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load server/.env regardless of the directory the process is started from.
// From src/config (ts-node) and dist/config (compiled) this resolves to server/.env.
dotenv_1.default.config({
    path: path_1.default.resolve(__dirname, "../../.env"),
    quiet: true,
});
//# sourceMappingURL=env.js.map