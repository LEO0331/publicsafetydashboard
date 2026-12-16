// Syntax-aware, dry-run by default. Replace duplicated type alias declarations
// with a shared type import only when the shapes match exactly.
import ts from "typescript";
import fs from "node:fs";
import assert from "node:assert/strict";
const file = "src/components/LocationMap.tsx";
const source = ts.createSourceFile(
  file,
  fs.readFileSync(file, "utf8"),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const shared = ts.createSourceFile(
  "publicContracts.ts",
  fs.readFileSync("src/components/publicContracts.ts", "utf8"),
  ts.ScriptTarget.Latest,
  true,
);
const name = "LocationItem";
const alias = source.statements.find(
  (s) => ts.isTypeAliasDeclaration(s) && s.name.text === name,
);
const canonical = shared.statements.find(
  (s) => ts.isTypeAliasDeclaration(s) && s.name.text === name,
);
assert.ok(canonical, "Missing canonical alias");
if (alias) {
  const printer = ts.createPrinter();
  const normalize = (node, tree) =>
    printer.printNode(ts.EmitHint.Unspecified, node, tree).replace(/\s+/g, "");
  assert.equal(
    normalize(alias.type, source),
    normalize(canonical.type, shared),
    "Refuse non-equivalent type migration",
  );
  const updated =
    source.text.slice(0, alias.getStart(source)) +
    'import type { LocationItem } from "./publicContracts";' +
    source.text.slice(alias.end);
  if (process.argv.includes("--write")) fs.writeFileSync(file, updated);
  else {
    console.log("Equivalent local alias can be migrated");
    process.exitCode = 1;
  }
} else console.log("Shared contract already used");
