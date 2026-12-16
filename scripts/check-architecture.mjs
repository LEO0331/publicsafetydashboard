import ts from "typescript";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
    );
}
const files = [...walk("src"), ...walk("app")].filter((p) => /\.tsx?$/.test(p));
const errors = [];
for (const file of files) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const client =
    file.startsWith("src/components/") ||
    /^["']use client["']/.test(source.text);
  const protectedRoute = /app\/api\/(admin\/(?!auth\/)|import\/)/.test(file);
  let observed = false;
  function visit(node) {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const spec = node.moduleSpecifier.text;
      const dest = path.normalize(path.join(path.dirname(file), spec));
      if (
        client &&
        !node.importClause?.isTypeOnly &&
        (/(^|\/)(server|db)(\/|$)/.test(dest) ||
          spec.startsWith("node:") ||
          spec === "better-sqlite3")
      )
        errors.push(file + ": infrastructure import " + spec);
    }
    if (
      ts.isCallExpression(node) &&
      node.expression.getText(source) === "observe"
    ) {
      const options = node.arguments[2];
      if (
        options &&
        ts.isObjectLiteralExpression(options) &&
        options.properties.some(
          (p) =>
            ts.isPropertyAssignment(p) &&
            p.name.getText(source) === "admin" &&
            p.initializer.kind === ts.SyntaxKind.TrueKeyword,
        )
      )
        observed = true;
    }
    if (ts.isStringLiteral(node) && node.text.toLowerCase() === "x-admin-token")
      errors.push(file + ": retired auth header");
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (protectedRoute && !observed)
    errors.push(file + ": missing protected wrapper");
}
assert.deepEqual(errors, []);
console.log("AST client/server and protected-route checks passed");
