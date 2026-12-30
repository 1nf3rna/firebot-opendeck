import { Uint8ArrayReader, Uint8ArrayWriter, ZipWriter } from "@zip.js/zip.js";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";

const root = "io.github.inferna.firebot-opendeck.sdPlugin";
const manifest = JSON.parse(await readFile(`${root}/manifest.json`, "utf8"));
const archive = new ZipWriter(new Uint8ArrayWriter());
const debug = process.argv.includes("--debug");

async function add(path) {
  const bytes = await readFile(`${root}/${path}`);
  await archive.add(`${root}/${path}`, new Uint8ArrayReader(bytes));
}

async function addDirectory(dir) {
  for (const entry of await readdir(`${root}/${dir}`, {
    withFileTypes: true,
  })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) await addDirectory(path);
    if (entry.isFile()) await add(path);
  }
}

// Only ship runtime files. A linked development plugin can contain local logs.
await add("manifest.json");
await add("bin/package.json");
await add("bin/plugin.js");
if (debug) await add("bin/plugin.js.map");
await addDirectory("imgs");
await addDirectory("ui");

const output = `dist/${manifest.UUID}-v${manifest.Version}${debug ? "-DEBUG" : ""}.streamDeckPlugin`;
await mkdir("dist", { recursive: true });
await writeFile(output, await archive.close());
console.log(output);
