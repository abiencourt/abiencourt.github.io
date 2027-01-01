import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./staging-build.mjs", import.meta.url));
const portfolioRevision = "a".repeat(40);

async function fixture(t, config) {
  const root = await mkdtemp(join(tmpdir(), "staging-build-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, ".github"));
  await writeFile(join(root, ".github/staging-preview.json"), JSON.stringify(config));
  return root;
}

function build(root, ...args) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, GITHUB_SHA: portfolioRevision },
  });
}

test("placeholder contains only a harmless page, robots policy and revision metadata", async (t) => {
  const root = await fixture(t, { mode: "placeholder", demo_commit: null });
  const result = build(root, "preview");
  assert.equal(result.status, 0, result.stderr);
  assert.match(await readFile(join(root, "preview/index.html"), "utf8"), /Staging deployment test/);
  assert.match(await readFile(join(root, "preview/robots.txt"), "utf8"), /Disallow: \//);
  const metadata = JSON.parse(await readFile(join(root, "preview/preview-revision.json"), "utf8"));
  assert.deepEqual(metadata, { portfolio_commit: portfolioRevision, demo_commit: null });
});

test("reject mutable companion refs and invalid execution modes", async (t) => {
  for (const config of [
    { mode: "site", demo_commit: "main" },
    { mode: "placeholder", demo_commit: "b".repeat(40) },
    { mode: "production", demo_commit: null },
  ]) {
    const root = await fixture(t, config);
    assert.notEqual(build(root, "--plan").status, 0);
  }
});

test("site build copies the portfolio without changing canonical links", async (t) => {
  const root = await fixture(t, { mode: "site", demo_commit: null });
  await mkdir(join(root, "portfolio"));
  const html =
    '<link rel="canonical" href="https://bncrt.com/"><a href="https://bncrt.com/threejs-experiments/">Horse</a>';
  await writeFile(join(root, "portfolio/index.html"), html);
  assert.equal(build(root, "preview").status, 0);
  assert.equal(await readFile(join(root, "preview/index.html"), "utf8"), html);
});

test("pinned demo is assembled locally and demo links and images are rewritten without changing canonicals", async (t) => {
  const root = await fixture(t, { mode: "site", demo_commit: null });
  await mkdir(join(root, "portfolio"));
  await mkdir(join(root, "companion/site/cookie"), { recursive: true });
  const html =
    '<link rel="canonical" href="https://bncrt.com/articles/"><a href="https://abiencourt.github.io/threejs-experiments/cookie/">Cookie</a><img src="https://abiencourt.github.io/threejs-experiments/cookie/render.jpg" alt="Cookie"><img src="https://example.com/image.jpg" alt="External">';
  await writeFile(join(root, "portfolio/index.html"), html);
  await writeFile(join(root, "companion/site/index.html"), "Demo");
  await writeFile(join(root, "companion/site/cookie/render.jpg"), "Poster fixture");
  const git = (...args) =>
    execFileSync("git", ["-C", join(root, "companion"), ...args], { encoding: "utf8" }).trim();
  git("init", "-q");
  git("add", "site");
  git(
    "-c",
    "user.name=Test",
    "-c",
    "user.email=test@example.invalid",
    "commit",
    "-qm",
    "test fixture",
  );
  const demo = git("rev-parse", "HEAD");
  await writeFile(
    join(root, ".github/staging-preview.json"),
    JSON.stringify({ mode: "site", demo_commit: demo }),
  );
  const result = build(root, "preview", "companion");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    await readFile(join(root, "preview/threejs-experiments/index.html"), "utf8"),
    "Demo",
  );
  assert.equal(
    await readFile(join(root, "preview/threejs-experiments/cookie/render.jpg"), "utf8"),
    "Poster fixture",
  );
  const output = await readFile(join(root, "preview/index.html"), "utf8");
  assert.match(output, /href="\/threejs-experiments\/cookie\/"/);
  assert.match(output, /src="\/threejs-experiments\/cookie\/render.jpg"/);
  assert.match(output, /src="https:\/\/example.com\/image.jpg"/);
  assert.match(
    await readFile(join(root, "preview/threejs-horse/index.html"), "utf8"),
    /threejs-experiments\/horse\//,
  );
  assert.match(output, /rel="canonical" href="https:\/\/bncrt.com\/articles\/"/);
  await writeFile(
    join(root, ".github/staging-preview.json"),
    JSON.stringify({ mode: "site", demo_commit: "b".repeat(40) }),
  );
  assert.notEqual(build(root, "mismatch", "companion").status, 0);
});

test("reject symlinks before packaging public artifacts", async (t) => {
  const root = await fixture(t, { mode: "site", demo_commit: null });
  await mkdir(join(root, "portfolio"));
  await writeFile(join(root, "outside.txt"), "fixture");
  await symlink(join(root, "outside.txt"), join(root, "portfolio/index.html"));
  assert.notEqual(build(root, "preview").status, 0);
});
