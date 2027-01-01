// Fetches the CC0 materials named in sources.json: node fetch.mjs <empty folder>. Nothing fetched is committed as it is.
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const to = process.argv[2];
if (!to) throw new Error("Usage: node fetch.mjs <empty folder>");
const sources = JSON.parse(
  await readFile(new URL("sources.json", import.meta.url), "utf8"),
);
const headers = { "User-Agent": "asset-fetch/1.0" };
const get = async (url) => {
  const answer = await fetch(url, { headers });
  if (!answer.ok) throw new Error(`${answer.status} for ${url}`);
  return answer;
};
async function save(url, path) {
  if (await stat(path).catch(() => null)) return;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, Buffer.from(await (await get(url)).arrayBuffer()));
  console.log(path);
}
const authors = {};
async function one(kind, id) {
  const files = await (
    await get(`https://api.polyhaven.com/files/${id}`)
  ).json();
  authors[id] = Object.keys(
    (await (await get(`https://api.polyhaven.com/info/${id}`)).json()).authors,
  );
  if (kind === "skies")
    await save(files.hdri["4k"].hdr.url, join(to, "skies", `${id}.hdr`));
  if (kind === "textures") {
    for (const [map, name] of [
      ["Diffuse", "colour"],
      ["nor_gl", "normal"],
      ["Rough", "rough"],
      ["AO", "ao"],
      ["Displacement", "height"],
    ]) {
      const file = files[map]?.["2k"]?.jpg ?? files[map]?.["2k"]?.png;
      if (file)
        await save(
          file.url,
          join(
            to,
            "textures",
            id,
            `${name}${file.url.slice(file.url.lastIndexOf("."))}`,
          ),
        );
    }
  }
  if (kind === "models") {
    const gltf = files.gltf["1k"].gltf;
    await save(gltf.url, join(to, "models", id, `${id}.gltf`));
    for (const [path, file] of Object.entries(gltf.include)) {
      if (path.includes("..")) throw new Error(`Unexpected path ${path}`);
      await save(file.url, join(to, "models", id, path));
    }
  }
}
for (const kind of ["skies", "textures", "models"])
  await Promise.all(sources[kind].map((id) => one(kind, id)));
await writeFile(join(to, "authors.json"), JSON.stringify(authors, null, 2));
