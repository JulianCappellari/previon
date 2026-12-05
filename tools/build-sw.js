"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

const root = path.resolve(__dirname, "..");
const shared = ["index.html", "manifest.webmanifest", "styles.css", "data.js", "engine.js", "kit.js", "pwa.js", "room.js", "room-ui.js", "vendor/peerjs.min.js", "vendor/qrcode.js", "app.js"];
const assetTypes = { ".png": "image/png", ".webp": "image/webp" };

function publicFiles(folder) {
  return fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap(entry => {
    const relative = path.posix.join(folder, entry.name);
    if (entry.isDirectory()) return publicFiles(relative);
    return entry.isFile() && Object.hasOwn(assetTypes, path.extname(entry.name)) ? [relative] : [];
  });
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function write(file, bytes) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file) || !fs.readFileSync(file).equals(bytes)) fs.writeFileSync(file, bytes);
}

function build(publish = false) {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const games = [...html.matchAll(/<script src="(games\/[^"]+\.js)" defer><\/script>/g)].map(([, name]) => name);
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  const files = [...new Set([...shared, ...games, ...publicFiles("assets")])].sort();
  if (!games.length) throw new Error("index.html no enlaza los juegos.");
  for (const { src } of manifest.icons) {
    if (!files.includes(src)) throw new Error("Falta el icono del manifiesto " + src);
  }
  const release = files.map(name => [name, fs.readFileSync(path.join(root, name))]);
  const checksums = Object.fromEntries(release.map(([name, bytes]) => [name, sha256(bytes)]));
  const runtime = fs.readFileSync(path.join(__dirname, "sw-runtime.js"), "utf8");
  const version = sha256(runtime + JSON.stringify(checksums)).slice(0, 16);
  const worker = Buffer.from(
    '"use strict";\n/* Generado por tools/build-sw.js. */\n' +
    "const VERSION = " + JSON.stringify(version) + ";\n" +
    "const FILES = " + JSON.stringify(checksums, null, 2) + ";\n\n" + runtime
  );
  write(path.join(root, "sw.js"), worker);

  if (publish) {
    const output = path.join(root, "dist");
    if (fs.existsSync(output) && !fs.lstatSync(output).isDirectory()) throw new Error("dist tiene que ser una carpeta local.");
    const existing = fs.existsSync(output) ? fs.readdirSync(output, { recursive: true, withFileTypes: true }) : [];
    const selected = new Set([...files, "sw.js"]);
    for (const entry of existing) {
      const name = path.relative(output, path.join(entry.parentPath, entry.name)).split(path.sep).join("/");
      if ((!entry.isFile() && !entry.isDirectory()) || (entry.isFile() && !selected.has(name))) {
        throw new Error("dist contiene un archivo ajeno a esta salida: " + name + ". Usá una carpeta dist vacía para generar la publicación.");
      }
    }
    for (const [name, bytes] of [...release, ["sw.js", worker]]) write(path.join(output, name), bytes);
  }
  console.log((publish ? "Publicación en dist: " : "sw.js generado: ") + files.length + " recursos, versión " + version);
}

if (require.main === module) build(process.argv.includes("--publish"));
module.exports = { build };
