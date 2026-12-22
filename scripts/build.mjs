/* Builds dist: the components as ES modules with their types, and the styles as plain CSS files. */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const at = (path) => new URL(path, root);
const join = (...names) => names.map((name) => readFileSync(at(`src/styles/${name}.css`), "utf8").trimEnd()).join("\n\n") + "\n";

rmSync(at("dist"), { recursive: true, force: true });
const run = (project) => execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", project], { cwd: root, stdio: "inherit" });
run("tsconfig.json");
run("tsconfig.build.json");

const TOKENS = ["tokens", "accents"];
const COMPONENTS = ["utilities", "controls", "inputs", "feedback", "stage", "nav", "menu", "motion"];
mkdirSync(at("dist"), { recursive: true });
writeFileSync(at("dist/tokens.css"), join(...TOKENS));
writeFileSync(at("dist/base.css"), join("base"));
writeFileSync(at("dist/components.css"), join(...COMPONENTS));
writeFileSync(at("dist/fonts.css"), join("fonts"));
// @import has to come first in a file, so the fonts lead.
writeFileSync(at("dist/styles.css"), join("fonts", ...TOKENS, "base", ...COMPONENTS));
