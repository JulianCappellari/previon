"use strict";
// Regenera las etiquetas <script> de games/*.js dentro de index.html.
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const files = fs.readdirSync(path.join(root, "games")).filter(name => name.endsWith(".js")).sort();
const tags = files.map(name => `  <script src="games/${name}" defer></script>`).join("\n");
const file = path.join(root, "index.html");
let html = fs.readFileSync(file, "utf8");
html = html.replace(/<!--GAMES-->[\s\S]*?<!--\/GAMES-->|<!--GAMES-->/, `<!--GAMES-->\n${tags}\n  <!--/GAMES-->`);
fs.writeFileSync(file, html);
console.log(files.length + " juegos enlazados");
