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
const graph = new Map(files.map((file) => [path.resolve(file), new Set()]));
const compilerOptions = {
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  module: ts.ModuleKind.ESNext,
};
let edges = 0;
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
  function addEdge(spec) {
    const resolved = ts.resolveModuleName(
      spec,
      path.resolve(file),
      compilerOptions,
      ts.sys,
    ).resolvedModule?.resolvedFileName;
    if (!resolved) {
      const asset = path.resolve(path.dirname(file), spec);
      const css = spec.endsWith(".css") && fs.existsSync(asset);
      if (spec.startsWith(".") && !css)
        errors.push(file + ": unresolved " + spec);
      return;
    }
    const target = path.resolve(resolved);
    if (!graph.has(target)) return;
    const outgoing = graph.get(path.resolve(file));
    if (!outgoing.has(target)) {
      outgoing.add(target);
      edges++;
    }
    const relativePath = path.relative(process.cwd(), target);
    const relative = relativePath.split(path.sep).join("/");
    if (
      /^(src\/(server|db)\/)/.test(file) &&
      /^(src\/components\/|app\/)/.test(relative)
    )
      errors.push(file + ": server-to-UI dependency " + spec);
    if (client && /^src\/(server|db)\//.test(relative))
      errors.push(file + ": client-to-server dependency " + spec);
  }
  function visit(node) {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      !node.importClause?.isTypeOnly
    )
      addEdge(node.moduleSpecifier.text);
    if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      !node.isTypeOnly
    )
      addEdge(node.moduleSpecifier.text);
    if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        node.expression.getText(source) === "require") &&
      node.arguments.length === 1 &&
      ts.isStringLiteral(node.arguments[0])
    )
      addEdge(node.arguments[0].text);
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
assert.ok(graph.size > 0 && edges > 0, "Dependency graph is empty");
const visiting = new Set();
const visited = new Set();
function checkCycles(file, chain = []) {
  if (visiting.has(file)) {
    const cycle = [...chain, file].map((p) => path.relative(process.cwd(), p));
    errors.push("Runtime dependency cycle: " + cycle.join(" -> "));
    return;
  }
  if (visited.has(file)) return;
  visiting.add(file);
  for (const target of graph.get(file)) checkCycles(target, [...chain, file]);
  visiting.delete(file);
  visited.add(file);
}
for (const file of graph.keys()) checkCycles(file);
assert.deepEqual(errors, []);
console.log(
  `AST boundaries and dependency graph passed (${graph.size} modules, ${edges} edges)`,
);
