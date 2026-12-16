module.exports = {
  forbidden: [
    { name: "no-runtime-cycles", severity: "error", from: {}, to: { circular: true } },
    { name: "server-no-ui", severity: "error", from: { path: "^src/(server|db)/" }, to: { path: "^(src/components/|app/)" } }
  ],
  options: { doNotFollow: { path: "node_modules" }, tsConfig: { fileName: "tsconfig.json" } }
};
