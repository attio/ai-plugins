// Builds the OpenAI upload ZIP for listed plugins into dist/, named `<plugin>-<version>.zip`.
// Usage: node scripts/build-openai-zip.ts [plugin...], where the plugins default to every listed plugin.
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { loadConfig } from "./lib/config.ts";
import { ROOT } from "./lib/report.ts";
import { zipName } from "./lib/versions.ts";
import { buildZip, collectUploadFiles } from "./lib/zip.ts";

const config = await loadConfig(ROOT);
const listed = config.plugins.filter((p) => p.listed);
const names = process.argv.slice(2);
for (const name of names) {
  if (!listed.some((p) => p.name === name)) {
    console.error(`${name} isn't a listed plugin in plugin.config.ts, so it has no OpenAI upload.`);
    process.exit(1);
  }
}
const outDir = join(ROOT, "dist");
await mkdir(outDir, { recursive: true });

for (const plugin of listed.filter((p) => names.length === 0 || names.includes(p.name))) {
  const files = await collectUploadFiles(join(ROOT, "plugins", plugin.name));
  const zip = buildZip(files);
  const name = zipName(plugin);
  await writeFile(join(outDir, name), zip);
  const sha256 = createHash("sha256").update(zip).digest("hex");
  console.log(`dist/${name}  ${files.length} files  ${zip.byteLength} bytes  sha256 ${sha256}`);
}
