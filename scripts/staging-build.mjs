import { execFileSync } from "node:child_process";
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const config = JSON.parse(await readFile(".github/staging-preview.json", "utf8"));
const shaPattern = /^[a-f0-9]{40}$/;
if (
  !["placeholder", "site"].includes(config.mode) ||
  (config.demo_commit !== null && !shaPattern.test(config.demo_commit)) ||
  (config.mode === "placeholder" && config.demo_commit !== null)
) {
  throw new Error("Invalid staging build configuration");
}

if (process.argv[2] === "--plan") {
  console.log(`mode=${config.mode}\ndemo_commit=${config.demo_commit ?? ""}`);
  process.exit(0);
}

const target = process.argv[2];
if (!target) throw new Error("Supply a new staging output directory");
const output = resolve(target);
const revision =
  process.env.GITHUB_SHA ?? execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (!shaPattern.test(revision)) throw new Error("Invalid portfolio revision");

// Reject links and special files before copying a static artifact.
async function assertStaticTree(path) {
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const child = join(path, entry.name);
    if (entry.isDirectory()) await assertStaticTree(child);
    else if (!entry.isFile()) throw new Error("Non-regular file in static artifact");
  }
}

async function rewriteDemoReferences(path) {
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const child = join(path, entry.name);
    if (entry.isDirectory()) await rewriteDemoReferences(child);
    else if (entry.name.endsWith(".html")) {
      const html = await readFile(child, "utf8");
      const rewritten = html.replace(/<(?:a|img)\b[^>]*>/gi, (tag) =>
        tag.replace(
          /(\b(?:href|src)\s*=\s*["'])https:\/\/(?:abiencourt\.github\.io|(?:www\.)?bncrt\.com)\/threejs-experiments\//gi,
          "$1/threejs-experiments/",
        ),
      );
      await writeFile(child, rewritten);
    }
  }
}

await mkdir(output, { recursive: false });
if (config.mode === "placeholder") {
  await writeFile(
    join(output, "index.html"),
    '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Staging deployment test</title></head><body><main><h1>Staging deployment test</h1><p>The automated staging deployment is working.</p></main></body></html>\n',
  );
} else {
  await assertStaticTree("portfolio");
  await cp("portfolio", output, { recursive: true, force: false });
  if (config.demo_commit) {
    const companion = process.argv[3];
    if (!companion) throw new Error("Pinned demo checkout missing");
    const actual = execFileSync("git", ["-C", companion, "rev-parse", "HEAD"], {
      encoding: "utf8",
    }).trim();
    if (actual !== config.demo_commit) throw new Error("Demo revision mismatch");
    const demoSite = join(companion, "site");
    await assertStaticTree(demoSite);
    await rewriteDemoReferences(output);
    await cp(demoSite, join(output, "threejs-experiments"), { recursive: true, force: false });
    // Preserve previous protected preview bookmarks without a second copy of the demo.
    for (const [legacy, target] of [
      ["threejs-horse", "/threejs-experiments/horse/"],
      ["threejs-horse/cookie", "/threejs-experiments/cookie/"],
    ]) {
      const dir = join(output, legacy);
      await mkdir(dir, { recursive: true });
      await writeFile(
        join(dir, "index.html"),
        `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${target}"><title>Experiment moved</title><a href="${target}">Open experience</a>
`,
      );
    }
  }
}
await writeFile(join(output, "robots.txt"), "User-agent: *\nDisallow: /\n");
await writeFile(
  join(output, "preview-revision.json"),
  JSON.stringify({ portfolio_commit: revision, demo_commit: config.demo_commit }, null, 2) + "\n",
);
await assertStaticTree(output);
console.log("Staging artifact prepared");
