import { execFileSync } from "node:child_process";

// Only known administrative files can skip deployment. A new input ships by default.
const administrative =
  /^(?:(?:README|AGENTS|CONTRIBUTING)\.md|\.github\/pull_request_template\.md|docs\/.*\.md|tests\/.*|playwright\.config\.mjs|commitlint\.config\.mjs)$/;
function needsDeployment() {
  if (process.env.GITHUB_EVENT_NAME === "workflow_dispatch") return true;
  if (process.env.GITHUB_EVENT_NAME !== "push") return false;
  const before = process.env.BEFORE_SHA;
  if (!before || /^0+$/.test(before)) return true;
  if (!/^[a-f0-9]{40}$/.test(before)) throw new Error("Invalid previous revision");
  const files = execFileSync(
    "git",
    ["diff", "--no-renames", "--name-only", "-z", before, "HEAD", "--"],
    { encoding: "utf8" },
  );
  return files.split("\0").some((file) => file && !administrative.test(file));
}
console.log("publish=" + needsDeployment());
