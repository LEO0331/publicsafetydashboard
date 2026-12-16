import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
const files = readdirSync("tests/integration")
  .filter((name) => name.endsWith(".test.mjs"))
  .map((name) => "tests/integration/" + name);
const result = spawnSync(
  process.execPath,
  [
    "--experimental-test-coverage",
    "--test-coverage-include=.tmp-test/*.js",
    "--test-coverage-include=app/api/**/*.ts",
    "--test-coverage-lines=80",
    "--test-coverage-branches=80",
    "--test-coverage-functions=80",
    "--test",
    ...files,
  ],
  { stdio: "inherit" },
);
process.exit(result.status ?? 1);
